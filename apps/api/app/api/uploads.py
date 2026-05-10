import os
import shutil
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from typing import Optional
from app.db.session import get_db
from app.models.user import User
from app.models.project import Project
from app.models.writing_sample import WritingSample
from app.models.source import Source
from app.models.source_chunk import SourceChunk
from app.core.security import get_current_user
from app.core.config import settings
from app.services.document_processing_service import extract_text_from_file, chunk_text, count_words
from app.services.rag_service import add_chunks_to_vector_store

router = APIRouter(prefix="/api", tags=["uploads"])

ALLOWED_TYPES = {".pdf", ".docx", ".txt", ".md"}


def save_upload(file: UploadFile, subfolder: str) -> str:
    os.makedirs(f"{settings.LOCAL_STORAGE_PATH}/{subfolder}", exist_ok=True)
    safe_name = file.filename.replace(" ", "_")
    path = f"{settings.LOCAL_STORAGE_PATH}/{subfolder}/{safe_name}"
    with open(path, "wb") as f:
        shutil.copyfileobj(file.file, f)
    return path


@router.post("/projects/{project_id}/upload-brief")
async def upload_brief(
    project_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    project = db.query(Project).filter(Project.id == project_id, Project.user_id == user.id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    path = save_upload(file, f"projects/{project_id}/brief")
    text = extract_text_from_file(path, file.filename)
    project.brief_text = text
    db.commit()
    return {"message": "Brief uploaded", "extracted_text_preview": text[:300]}


@router.post("/projects/{project_id}/upload-rubric")
async def upload_rubric(
    project_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    project = db.query(Project).filter(Project.id == project_id, Project.user_id == user.id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    path = save_upload(file, f"projects/{project_id}/rubric")
    text = extract_text_from_file(path, file.filename)
    project.rubric_text = text
    db.commit()
    return {"message": "Rubric uploaded", "extracted_text_preview": text[:300]}


@router.post("/projects/{project_id}/upload-sources")
async def upload_source(
    project_id: int,
    file: UploadFile = File(...),
    title: str = Form(...),
    author: str = Form(""),
    year: str = Form(""),
    publisher: str = Form(""),
    journal: str = Form(""),
    url: str = Form(""),
    doi: str = Form(""),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    project = db.query(Project).filter(Project.id == project_id, Project.user_id == user.id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in ALLOWED_TYPES:
        raise HTTPException(status_code=400, detail=f"File type {ext} not supported")

    path = save_upload(file, f"projects/{project_id}/sources")
    text = extract_text_from_file(path, file.filename)

    source = Source(
        user_id=user.id,
        project_id=project_id,
        title=title,
        author=author or None,
        year=year or None,
        publisher=publisher or None,
        journal=journal or None,
        url=url or None,
        doi=doi or None,
        source_type=ext.lstrip("."),
        file_path=path,
        extracted_text=text,
    )
    db.add(source)
    db.commit()
    db.refresh(source)

    chunks = chunk_text(text)
    metadata = {"title": title, "author": author, "year": year, "source_id": source.id}
    chroma_ids = add_chunks_to_vector_store(source.id, chunks, metadata)

    for i, chunk_text_item in enumerate(chunks):
        chunk = SourceChunk(
            source_id=source.id,
            chunk_text=chunk_text_item,
            chunk_index=i,
            chroma_id=chroma_ids[i] if i < len(chroma_ids) else None,
        )
        db.add(chunk)
    db.commit()

    return {
        "message": "Source uploaded and indexed",
        "source_id": source.id,
        "chunks_created": len(chunks),
        "word_count": count_words(text),
    }


@router.post("/style/upload-samples")
async def upload_writing_sample(
    file: UploadFile = File(...),
    title: str = Form(...),
    document_type: str = Form("essay"),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in ALLOWED_TYPES:
        raise HTTPException(status_code=400, detail=f"File type {ext} not supported")

    path = save_upload(file, f"users/{user.id}/samples")
    text = extract_text_from_file(path, file.filename)
    wc = count_words(text)

    sample = WritingSample(
        user_id=user.id,
        title=title,
        file_path=path,
        extracted_text=text,
        word_count=wc,
        document_type=document_type,
    )
    db.add(sample)
    db.commit()
    db.refresh(sample)

    return {
        "message": "Writing sample uploaded",
        "sample_id": sample.id,
        "word_count": wc,
        "preview": text[:300],
    }
