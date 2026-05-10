from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text, JSON, Float
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.db.session import Base


class AuthenticityReport(Base):
    __tablename__ = "authenticity_reports"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False)
    style_match_score = Column(Float)
    user_input_level = Column(String)  # Low, Medium, High
    generic_phrases_count = Column(Integer, default=0)
    generic_phrases = Column(JSON)
    personal_argument_strength = Column(String)
    citation_gaps = Column(Integer, default=0)
    unsupported_claims = Column(Integer, default=0)
    recommendations = Column(JSON)
    report_json = Column(JSON)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    project = relationship("Project", back_populates="authenticity_reports")
