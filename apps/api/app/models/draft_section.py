from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.db.session import Base


class DraftSection(Base):
    __tablename__ = "draft_sections"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False)
    title = Column(String, nullable=False)
    section_order = Column(Integer, default=0)
    target_word_count = Column(Integer, default=300)
    content = Column(Text)
    status = Column(String, default="empty")  # empty, generated, edited, approved
    purpose = Column(Text)
    user_notes = Column(Text)
    marking_criteria = Column(Text)
    style_match_score = Column(Integer)
    citation_notes = Column(JSON)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    project = relationship("Project", back_populates="draft_sections")
    citations = relationship("Citation", back_populates="section", cascade="all, delete-orphan")
