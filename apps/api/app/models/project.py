from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.db.session import Base


class Project(Base):
    __tablename__ = "projects"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    title = Column(String, nullable=False)
    document_type = Column(String, nullable=False)
    mode = Column(String, default="academic")  # academic, professional, creator
    word_count_target = Column(Integer, default=2000)
    referencing_style = Column(String, default="Harvard")
    topic = Column(Text)
    main_argument = Column(Text)
    user_notes = Column(Text)
    target_audience = Column(String)
    tone_preference = Column(String)
    deadline = Column(DateTime(timezone=True))
    status = Column(String, default="draft")  # draft, in_progress, complete
    outline_json = Column(JSON)
    brief_text = Column(Text)
    rubric_text = Column(Text)
    brief_analysis = Column(JSON)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    user = relationship("User", back_populates="projects")
    sources = relationship("Source", back_populates="project", cascade="all, delete-orphan")
    draft_sections = relationship("DraftSection", back_populates="project", cascade="all, delete-orphan", order_by="DraftSection.section_order")
    citations = relationship("Citation", back_populates="project", cascade="all, delete-orphan")
    quality_reports = relationship("QualityReport", back_populates="project", cascade="all, delete-orphan")
    authenticity_reports = relationship("AuthenticityReport", back_populates="project", cascade="all, delete-orphan")
    version_history = relationship("VersionHistory", back_populates="project", cascade="all, delete-orphan")
    exports = relationship("Export", back_populates="project", cascade="all, delete-orphan")
