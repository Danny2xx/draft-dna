from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text, JSON, Boolean
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.db.session import Base


class Source(Base):
    __tablename__ = "sources"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=True)
    title = Column(String, nullable=False)
    author = Column(String)
    year = Column(String)
    publisher = Column(String)
    journal = Column(String)
    url = Column(String)
    doi = Column(String)
    source_type = Column(String, default="pdf")  # pdf, docx, txt, web, doi, manual
    file_path = Column(String)
    extracted_text = Column(Text)
    approved_for_citation = Column(Boolean, default=True)
    metadata_json = Column(JSON)
    harvard_citation = Column(Text)
    apa_citation = Column(Text)
    ieee_citation = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="sources")
    project = relationship("Project", back_populates="sources")
    chunks = relationship("SourceChunk", back_populates="source", cascade="all, delete-orphan")
    citations = relationship("Citation", back_populates="source")
