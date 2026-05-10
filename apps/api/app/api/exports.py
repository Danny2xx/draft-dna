import os
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from pydantic import BaseModel
from app.db.session import get_db
from app.models.user import User
from app.models.project import Project
from app.models.draft_section import DraftSection
from app.models.citation import Citation
from app.models.source import Source
from app.models.export import Export
from app.core.security import get_current_user
from app.services.export_service import export_docx, export_pdf
from app.services.ai_service import generate_references

router = APIRouter(prefix="/api/projects", tags=["exports"])


class ExportRequest(BaseModel):
    format: str = "docx"  # docx or pdf
    include_references: bool = True
    include_appendix: bool = False
    include_ai_disclosure: bool = False


@router.post("/{project_id}/export-docx")
def export_as_docx(project_id: int, data: ExportRequest, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    project = db.query(Project).filter(Project.id == project_id, Project.user_id == user.id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    sections = db.query(DraftSection).filter(DraftSection.project_id == project_id).order_by(DraftSection.section_order).all()
    section_dicts = [{"title": s.title, "content": s.content or "", "section_order": s.section_order} for s in sections]

    references = []
    if data.include_references:
        cited_ids = [c[0] for c in db.query(Citation.source_id).filter(Citation.project_id == project_id, Citation.source_id.isnot(None)).distinct().all()]
        sources = db.query(Source).filter(Source.id.in_(cited_ids)).all() if cited_ids else db.query(Source).filter(Source.project_id == project_id).all()
        source_dicts = [{"id": s.id, "title": s.title, "author": s.author, "year": s.year, "publisher": s.publisher, "journal": s.journal, "url": s.url} for s in sources]
        ref_data = generate_references(source_dicts, project.referencing_style)
        references = [r.get("reference", "") for r in ref_data]

    project_dict = {"id": project.id, "title": project.title, "document_type": project.document_type, "referencing_style": project.referencing_style}
    file_path = export_docx(project_dict, section_dicts, references, data.include_ai_disclosure)

    export_record = Export(project_id=project_id, format="docx", file_path=file_path, include_references=data.include_references, include_ai_disclosure=data.include_ai_disclosure)
    db.add(export_record)
    db.commit()

    if os.path.exists(file_path):
        return FileResponse(file_path, filename=f"{project.title}.docx", media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document")
    return {"message": "Export generated", "path": file_path}


@router.post("/{project_id}/export-pdf")
def export_as_pdf(project_id: int, data: ExportRequest, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    project = db.query(Project).filter(Project.id == project_id, Project.user_id == user.id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    sections = db.query(DraftSection).filter(DraftSection.project_id == project_id).order_by(DraftSection.section_order).all()
    section_dicts = [{"title": s.title, "content": s.content or "", "section_order": s.section_order} for s in sections]

    references = []
    if data.include_references:
        cited_ids = [c[0] for c in db.query(Citation.source_id).filter(Citation.project_id == project_id, Citation.source_id.isnot(None)).distinct().all()]
        sources = db.query(Source).filter(Source.id.in_(cited_ids)).all() if cited_ids else db.query(Source).filter(Source.project_id == project_id).all()
        source_dicts = [{"id": s.id, "title": s.title, "author": s.author, "year": s.year, "publisher": s.publisher, "journal": s.journal, "url": s.url} for s in sources]
        ref_data = generate_references(source_dicts, project.referencing_style)
        references = [r.get("reference", "") for r in ref_data]

    project_dict = {"id": project.id, "title": project.title, "document_type": project.document_type, "referencing_style": project.referencing_style}
    file_path = export_pdf(project_dict, section_dicts, references, data.include_ai_disclosure)

    export_record = Export(project_id=project_id, format="pdf", file_path=file_path, include_references=data.include_references, include_ai_disclosure=data.include_ai_disclosure)
    db.add(export_record)
    db.commit()

    if os.path.exists(file_path):
        return FileResponse(file_path, filename=f"{project.title}.pdf", media_type="application/pdf")
    return {"message": "Export generated", "path": file_path}
