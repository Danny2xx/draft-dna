from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.db.session import Base


class WritingStyleProfile(Base):
    __tablename__ = "writing_style_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
    tone = Column(String)
    sentence_style = Column(String)
    vocabulary_level = Column(String)
    formality_level = Column(String)
    paragraph_style = Column(String)
    explanation_style = Column(String)
    argument_style = Column(String)
    transition_style = Column(String)
    use_of_examples = Column(String)
    strengths = Column(Text)
    weaknesses = Column(Text)
    banned_phrases = Column(JSON)
    preferred_style_notes = Column(Text)
    profile_json = Column(JSON)
    sample_paragraph = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    user = relationship("User", back_populates="writing_style_profile")
