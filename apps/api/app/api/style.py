from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.user import User
from app.models.writing_sample import WritingSample
from app.models.writing_style_profile import WritingStyleProfile
from app.schemas.source import StyleProfileOut, StyleProfileUpdate
from app.core.security import get_current_user
from app.services.ai_service import analyse_writing_style

router = APIRouter(prefix="/api/style", tags=["style"])


@router.post("/generate-profile", response_model=StyleProfileOut)
def generate_profile(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    samples = db.query(WritingSample).filter(WritingSample.user_id == user.id).all()
    if not samples:
        raise HTTPException(status_code=400, detail="Upload at least one writing sample first")

    texts = [s.extracted_text for s in samples if s.extracted_text]
    profile_data = analyse_writing_style(texts)

    existing = db.query(WritingStyleProfile).filter(WritingStyleProfile.user_id == user.id).first()
    if existing:
        for k, v in profile_data.items():
            if hasattr(existing, k):
                setattr(existing, k, v)
        existing.profile_json = profile_data
        db.commit()
        db.refresh(existing)
        return existing

    profile = WritingStyleProfile(
        user_id=user.id,
        tone=profile_data.get("tone"),
        sentence_style=profile_data.get("sentence_style"),
        vocabulary_level=profile_data.get("vocabulary_level"),
        formality_level=profile_data.get("formality_level"),
        paragraph_style=profile_data.get("paragraph_style"),
        explanation_style=profile_data.get("explanation_style"),
        argument_style=profile_data.get("argument_style"),
        transition_style=profile_data.get("transition_style"),
        use_of_examples=profile_data.get("use_of_examples"),
        strengths=profile_data.get("strengths"),
        weaknesses=profile_data.get("weaknesses"),
        banned_phrases=profile_data.get("banned_phrases"),
        preferred_style_notes=profile_data.get("preferred_style_notes"),
        sample_paragraph=profile_data.get("sample_paragraph"),
        profile_json=profile_data,
    )
    db.add(profile)
    db.commit()
    db.refresh(profile)
    return profile


@router.get("/profile")
def get_profile(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    profile = db.query(WritingStyleProfile).filter(WritingStyleProfile.user_id == user.id).first()
    if not profile:
        return None
    return profile


@router.patch("/profile", response_model=StyleProfileOut)
def update_profile(data: StyleProfileUpdate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    profile = db.query(WritingStyleProfile).filter(WritingStyleProfile.user_id == user.id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="No profile found")
    for k, v in data.model_dump(exclude_none=True).items():
        setattr(profile, k, v)
    db.commit()
    db.refresh(profile)
    return profile


@router.get("/samples")
def get_samples(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    samples = db.query(WritingSample).filter(WritingSample.user_id == user.id).all()
    return [{"id": s.id, "title": s.title, "word_count": s.word_count, "document_type": s.document_type, "created_at": s.created_at} for s in samples]
