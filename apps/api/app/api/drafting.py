from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, List
from app.db.session import get_db
from app.models.user import User
from app.models.project import Project
from app.models.draft_section import DraftSection
from app.models.source import Source
from app.models.citation import Citation
from app.models.writing_style_profile import WritingStyleProfile
from app.models.version_history import VersionHistory
from app.core.security import get_current_user
from app.services.ai_service import generate_outline, generate_section, improve_section, check_style_match

router = APIRouter(prefix="/api/projects", tags=["drafting"])


class OutlineRequest(BaseModel):
    regenerate: bool = False


class GenerateSectionRequest(BaseModel):
    section_id: int
    additional_notes: Optional[str] = None


class ImproveSectionRequest(BaseModel):
    section_id: int
    instruction: str  # "make_more_critical", "simplify", "expand", "shorten", "add_example"
    content: Optional[str] = None


class StyleMatchRequest(BaseModel):
    section_id: int


@router.post("/{project_id}/generate-outline")
def generate_project_outline(project_id: int, data: OutlineRequest, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    project = db.query(Project).filter(Project.id == project_id, Project.user_id == user.id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    outline = generate_outline(
        topic=project.topic or project.title,
        document_type=project.document_type,
        word_count=project.word_count_target,
        brief_text=project.brief_text or "",
        rubric_text=project.rubric_text or "",
        user_notes=project.user_notes or "",
        referencing_style=project.referencing_style,
        main_argument=project.main_argument or "",
    )

    project.outline_json = outline

    # Snapshot for version history
    vh = VersionHistory(project_id=project_id, version_type="outline", version_label="Generated outline", content_snapshot=outline)
    db.add(vh)
    db.commit()
    db.refresh(project)
    return outline


@router.post("/{project_id}/generate-section")
def generate_project_section(project_id: int, data: GenerateSectionRequest, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    project = db.query(Project).filter(Project.id == project_id, Project.user_id == user.id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    section = db.query(DraftSection).filter(DraftSection.id == data.section_id, DraftSection.project_id == project_id).first()
    if not section:
        raise HTTPException(status_code=404, detail="Section not found")

    style_profile = {}
    sp = db.query(WritingStyleProfile).filter(WritingStyleProfile.user_id == user.id).first()
    if sp and sp.profile_json:
        style_profile = sp.profile_json

    sources = db.query(Source).filter(Source.project_id == project_id, Source.approved_for_citation == True).all()
    source_ids = [s.id for s in sources]

    from app.services.rag_service import retrieve_relevant_chunks
    query = f"{section.title} {project.topic or ''} {section.purpose or ''}"
    chunks = retrieve_relevant_chunks(query, source_ids, n_results=5)

    if not chunks and sources:
        # Fallback: use raw source metadata
        chunks = [{"text": s.extracted_text[:500] if s.extracted_text else "", "source_id": s.id, "source_title": s.title, "author": s.author or "", "year": s.year or ""} for s in sources[:3]]

    result = generate_section(
        section_title=section.title,
        section_purpose=section.purpose or "",
        word_count=section.target_word_count,
        user_notes=(project.user_notes or "") + " " + (data.additional_notes or ""),
        main_argument=project.main_argument or "",
        style_profile=style_profile,
        source_chunks=chunks,
        referencing_style=project.referencing_style,
        topic=project.topic or project.title,
    )

    section.content = result.get("content", "")
    section.status = "generated"

    # Save citations
    for cit_data in result.get("citations_used", []):
        source_title = cit_data.get("source_title") or ""
        matching_source = next((s for s in sources if s.title and source_title and s.title.lower() in source_title.lower()), None)
        cit = Citation(
            project_id=project_id,
            section_id=section.id,
            source_id=matching_source.id if matching_source else None,
            claim_text=cit_data.get("claim", ""),
            citation_text=cit_data.get("in_text", ""),
            citation_style=project.referencing_style,
            confidence_level=cit_data.get("confidence", "Medium"),
        )
        db.add(cit)

    vh = VersionHistory(project_id=project_id, version_type="section_draft", version_label=f"Generated: {section.title}", content_snapshot={"section_id": section.id, "content": section.content[:500]})
    db.add(vh)
    db.commit()
    db.refresh(section)

    return {
        "section": {
            "id": section.id,
            "title": section.title,
            "content": section.content,
            "status": section.status,
        },
        "citations_used": result.get("citations_used", []),
        "unsupported_claims": result.get("unsupported_claims", []),
    }


@router.post("/{project_id}/improve-section")
def improve_project_section(project_id: int, data: ImproveSectionRequest, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    project = db.query(Project).filter(Project.id == project_id, Project.user_id == user.id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    section = db.query(DraftSection).filter(DraftSection.id == data.section_id, DraftSection.project_id == project_id).first()
    if not section:
        raise HTTPException(status_code=404, detail="Section not found")

    style_profile = {}
    sp = db.query(WritingStyleProfile).filter(WritingStyleProfile.user_id == user.id).first()
    if sp and sp.profile_json:
        style_profile = sp.profile_json

    content_to_improve = data.content or section.content or ""
    improved = improve_section(content_to_improve, data.instruction, style_profile)

    section.content = improved
    section.status = "edited"
    db.commit()
    db.refresh(section)

    return {"content": improved, "section_id": section.id}


@router.post("/{project_id}/run-style-match")
def run_style_match(project_id: int, data: StyleMatchRequest, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    project = db.query(Project).filter(Project.id == project_id, Project.user_id == user.id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    section = db.query(DraftSection).filter(DraftSection.id == data.section_id, DraftSection.project_id == project_id).first()
    if not section:
        raise HTTPException(status_code=404, detail="Section not found")

    style_profile = {}
    sp = db.query(WritingStyleProfile).filter(WritingStyleProfile.user_id == user.id).first()
    if sp and sp.profile_json:
        style_profile = sp.profile_json

    result = check_style_match(section.content or "", style_profile)
    if "match_score" in result:
        section.style_match_score = result["match_score"]
        db.commit()

    return result
