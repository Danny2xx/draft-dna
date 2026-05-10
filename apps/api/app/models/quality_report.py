from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text, JSON, Float
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.db.session import Base


class QualityReport(Base):
    __tablename__ = "quality_reports"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False)
    writing_style_match = Column(Float)
    citation_quality = Column(Float)
    rubric_alignment = Column(Float)
    structure_score = Column(Float)
    clarity_score = Column(Float)
    critical_analysis = Column(String)
    unsupported_claims_count = Column(Integer, default=0)
    references_used = Column(Integer, default=0)
    generic_phrases_count = Column(Integer, default=0)
    report_json = Column(JSON)
    recommendations = Column(JSON)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    project = relationship("Project", back_populates="quality_reports")
