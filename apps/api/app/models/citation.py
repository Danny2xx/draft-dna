from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text, Float
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.db.session import Base


class Citation(Base):
    __tablename__ = "citations"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False)
    section_id = Column(Integer, ForeignKey("draft_sections.id"), nullable=True)
    source_id = Column(Integer, ForeignKey("sources.id"), nullable=True)
    claim_text = Column(Text)
    citation_text = Column(String)   # in-text citation e.g. (Author, 2024)
    reference_text = Column(Text)    # full reference entry
    citation_style = Column(String, default="Harvard")
    confidence_level = Column(String, default="Medium")  # High, Medium, Low, Unsupported
    confidence_score = Column(Float)
    confidence_reason = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    project = relationship("Project", back_populates="citations")
    section = relationship("DraftSection", back_populates="citations")
    source = relationship("Source", back_populates="citations")
