from pydantic import BaseModel
from typing import Optional, Any
from datetime import datetime


class SourceCreate(BaseModel):
    title: str
    author: Optional[str] = None
    year: Optional[str] = None
    publisher: Optional[str] = None
    journal: Optional[str] = None
    url: Optional[str] = None
    doi: Optional[str] = None
    source_type: str = "pdf"


class SourceOut(BaseModel):
    id: int
    user_id: int
    project_id: Optional[int]
    title: str
    author: Optional[str]
    year: Optional[str]
    publisher: Optional[str]
    journal: Optional[str]
    url: Optional[str]
    doi: Optional[str]
    source_type: str
    approved_for_citation: bool
    harvard_citation: Optional[str]
    apa_citation: Optional[str]
    ieee_citation: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True


class StyleProfileOut(BaseModel):
    id: int
    user_id: int
    tone: Optional[str]
    sentence_style: Optional[str]
    vocabulary_level: Optional[str]
    formality_level: Optional[str]
    paragraph_style: Optional[str]
    explanation_style: Optional[str]
    argument_style: Optional[str]
    transition_style: Optional[str]
    use_of_examples: Optional[str]
    strengths: Optional[str]
    weaknesses: Optional[str]
    banned_phrases: Optional[Any]
    preferred_style_notes: Optional[str]
    profile_json: Optional[Any]
    sample_paragraph: Optional[str]
    created_at: datetime
    updated_at: Optional[datetime]

    class Config:
        from_attributes = True


class StyleProfileUpdate(BaseModel):
    tone: Optional[str] = None
    sentence_style: Optional[str] = None
    vocabulary_level: Optional[str] = None
    formality_level: Optional[str] = None
    paragraph_style: Optional[str] = None
    explanation_style: Optional[str] = None
    argument_style: Optional[str] = None
    strengths: Optional[str] = None
    weaknesses: Optional[str] = None
    preferred_style_notes: Optional[str] = None
