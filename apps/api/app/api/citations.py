from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, List
from app.db.session import get_db
from app.models.user import User
from app.models.project import Project
from app.models.source import Source
from app.models.citation import Citation
from app.core.security import get_current_user
from app.services.ai_service import find_citations_for_claim, generate_references
from app.services.rag_service import retrieve_relevant_chunks

router = APIRouter(prefix="/api/projects", tags=["citations"])


class FindCitationRequest(BaseModel):
    claim: str
    section_id: Optional[int] = None


class CheckCitationsRequest(BaseModel):
    section_id: Optional[int] = None


@router.post("/{project_id}/find-citations")
def find_citations(project_id: int, data: FindCitationRequest, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    project = db.query(Project).filter(Project.id == project_id, Project.user_id == user.id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    sources = db.query(Source).filter(Source.project_id == project_id, Source.approved_for_citation == True).all()
    source_ids = [s.id for s in sources]

    chunks = retrieve_relevant_chunks(data.claim, source_ids, n_results=3)
    if not chunks and sources:
        chunks = [{"text": s.extracted_text[:300] if s.extracted_text else "", "source_id": s.id, "source_title": s.title, "author": s.author or "Anon", "year": s.year or "n.d."} for s in sources[:3]]

    result = find_citations_for_claim(data.claim, chunks, project.referencing_style)
    return result


@router.post("/{project_id}/check-citations")
def check_citations(project_id: int, data: CheckCitationsRequest, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    project = db.query(Project).filter(Project.id == project_id, Project.user_id == user.id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    citations = db.query(Citation).filter(Citation.project_id == project_id)
    if data.section_id:
        citations = citations.filter(Citation.section_id == data.section_id)
    citations = citations.all()

    high = sum(1 for c in citations if c.confidence_level == "High")
    medium = sum(1 for c in citations if c.confidence_level == "Medium")
    low = sum(1 for c in citations if c.confidence_level == "Low")
    unsupported = sum(1 for c in citations if c.confidence_level == "Unsupported")

    return {
        "total_citations": len(citations),
        "high_confidence": high,
        "medium_confidence": medium,
        "low_confidence": low,
        "unsupported": unsupported,
        "citations": [
            {
                "id": c.id,
                "claim": c.claim_text,
                "citation": c.citation_text,
                "confidence": c.confidence_level,
                "source_id": c.source_id,
            }
            for c in citations
        ]
    }


@router.post("/{project_id}/generate-references")
def generate_reference_list(project_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    project = db.query(Project).filter(Project.id == project_id, Project.user_id == user.id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    cited_source_ids = db.query(Citation.source_id).filter(
        Citation.project_id == project_id,
        Citation.source_id.isnot(None)
    ).distinct().all()
    cited_ids = [c[0] for c in cited_source_ids]

    sources = db.query(Source).filter(Source.id.in_(cited_ids)).all() if cited_ids else []
    if not sources:
        sources = db.query(Source).filter(Source.project_id == project_id).all()

    source_dicts = [{"id": s.id, "title": s.title, "author": s.author, "year": s.year, "publisher": s.publisher, "journal": s.journal, "url": s.url} for s in sources]
    references = generate_references(source_dicts, project.referencing_style)

    return {
        "style": project.referencing_style,
        "references": references,
        "source_count": len(sources),
    }


@router.get("/{project_id}/sources")
def get_project_sources(project_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    project = db.query(Project).filter(Project.id == project_id, Project.user_id == user.id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    sources = db.query(Source).filter(Source.project_id == project_id).all()
    return [{"id": s.id, "title": s.title, "author": s.author, "year": s.year, "source_type": s.source_type, "approved_for_citation": s.approved_for_citation} for s in sources]
