from pydantic import BaseModel
from typing import Optional, List, Any
from datetime import datetime


class ProjectCreate(BaseModel):
    title: str
    document_type: str
    mode: str = "academic"
    word_count_target: int = 2000
    referencing_style: str = "Harvard"
    topic: Optional[str] = None
    main_argument: Optional[str] = None
    user_notes: Optional[str] = None
    target_audience: Optional[str] = None
    tone_preference: Optional[str] = None
    deadline: Optional[datetime] = None


class ProjectUpdate(BaseModel):
    title: Optional[str] = None
    document_type: Optional[str] = None
    mode: Optional[str] = None
    word_count_target: Optional[int] = None
    referencing_style: Optional[str] = None
    topic: Optional[str] = None
    main_argument: Optional[str] = None
    user_notes: Optional[str] = None
    target_audience: Optional[str] = None
    tone_preference: Optional[str] = None
    deadline: Optional[datetime] = None
    status: Optional[str] = None
    outline_json: Optional[Any] = None


class ProjectOut(BaseModel):
    id: int
    user_id: int
    title: str
    document_type: str
    mode: str
    word_count_target: int
    referencing_style: str
    topic: Optional[str]
    main_argument: Optional[str]
    user_notes: Optional[str]
    target_audience: Optional[str]
    tone_preference: Optional[str]
    deadline: Optional[datetime]
    status: str
    outline_json: Optional[Any]
    brief_text: Optional[str]
    rubric_text: Optional[str]
    brief_analysis: Optional[Any]
    created_at: datetime
    updated_at: Optional[datetime]

    class Config:
        from_attributes = True


class DraftSectionCreate(BaseModel):
    title: str
    section_order: int = 0
    target_word_count: int = 300
    purpose: Optional[str] = None
    user_notes: Optional[str] = None
    marking_criteria: Optional[str] = None


class DraftSectionUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    status: Optional[str] = None
    user_notes: Optional[str] = None
    section_order: Optional[int] = None
    target_word_count: Optional[int] = None


class DraftSectionOut(BaseModel):
    id: int
    project_id: int
    title: str
    section_order: int
    target_word_count: int
    content: Optional[str]
    status: str
    purpose: Optional[str]
    user_notes: Optional[str]
    marking_criteria: Optional[str]
    style_match_score: Optional[int]
    created_at: datetime
    updated_at: Optional[datetime]

    class Config:
        from_attributes = True
