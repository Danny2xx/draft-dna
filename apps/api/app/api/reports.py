from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.user import User
from app.models.project import Project
from app.models.draft_section import DraftSection
from app.models.writing_style_profile import WritingStyleProfile
from app.models.quality_report import QualityReport
from app.models.authenticity_report import AuthenticityReport
from app.models.version_history import VersionHistory
from app.core.security import get_current_user
from app.services.ai_service import generate_quality_report, generate_authenticity_report

router = APIRouter(prefix="/api/projects", tags=["reports"])


@router.post("/{project_id}/run-quality-check")
def run_quality_check(project_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    project = db.query(Project).filter(Project.id == project_id, Project.user_id == user.id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    sections = db.query(DraftSection).filter(DraftSection.project_id == project_id).all()
    section_dicts = [{"title": s.title, "content": s.content, "word_count": len((s.content or "").split())} for s in sections]

    # Count [UNSUPPORTED CLAIM] flags directly from section content
    real_unsupported = sum(
        s.get("content", "").count("[UNSUPPORTED CLAIM]")
        for s in section_dicts if s.get("content")
    )

    project_dict = {"title": project.title, "document_type": project.document_type, "referencing_style": project.referencing_style, "word_count_target": project.word_count_target}
    report_data = generate_quality_report(project_dict, section_dicts)
    report_data["unsupported_claims_count"] = max(report_data.get("unsupported_claims_count", 0), real_unsupported)

    report = QualityReport(
        project_id=project_id,
        writing_style_match=report_data.get("writing_style_match"),
        citation_quality=report_data.get("citation_quality"),
        rubric_alignment=report_data.get("rubric_alignment"),
        structure_score=report_data.get("structure_score"),
        clarity_score=report_data.get("clarity_score"),
        critical_analysis=report_data.get("critical_analysis"),
        unsupported_claims_count=report_data["unsupported_claims_count"],
        references_used=report_data.get("references_used", 0),
        generic_phrases_count=report_data.get("generic_phrases_count", 0),
        report_json=report_data,
        recommendations=report_data.get("recommendations", []),
    )
    db.add(report)
    db.commit()
    db.refresh(report)
    return report_data


@router.post("/{project_id}/run-authenticity-report")
def run_authenticity_report(project_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    project = db.query(Project).filter(Project.id == project_id, Project.user_id == user.id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    sections = db.query(DraftSection).filter(DraftSection.project_id == project_id).all()
    section_dicts = [{"title": s.title, "content": s.content} for s in sections]

    style_profile = {}
    sp = db.query(WritingStyleProfile).filter(WritingStyleProfile.user_id == user.id).first()
    if sp and sp.profile_json:
        style_profile = sp.profile_json

    project_dict = {"title": project.title, "user_notes": project.user_notes, "main_argument": project.main_argument}
    report_data = generate_authenticity_report(project_dict, section_dicts, style_profile)

    report = AuthenticityReport(
        project_id=project_id,
        style_match_score=report_data.get("style_match_score"),
        user_input_level=report_data.get("user_input_level"),
        generic_phrases_count=report_data.get("generic_phrases_count", 0),
        generic_phrases=report_data.get("generic_phrases", []),
        personal_argument_strength=report_data.get("personal_argument_strength"),
        citation_gaps=report_data.get("citation_gaps", 0),
        unsupported_claims=report_data.get("unsupported_claims", 0),
        recommendations=report_data.get("recommendations", []),
        report_json=report_data,
    )
    db.add(report)
    db.commit()
    return report_data


@router.get("/{project_id}/reports")
def get_reports(project_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    project = db.query(Project).filter(Project.id == project_id, Project.user_id == user.id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    quality = db.query(QualityReport).filter(QualityReport.project_id == project_id).order_by(QualityReport.created_at.desc()).first()
    authenticity = db.query(AuthenticityReport).filter(AuthenticityReport.project_id == project_id).order_by(AuthenticityReport.created_at.desc()).first()

    return {
        "quality_report": quality.report_json if quality else None,
        "authenticity_report": authenticity.report_json if authenticity else None,
    }


@router.get("/{project_id}/history")
def get_version_history(project_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    project = db.query(Project).filter(Project.id == project_id, Project.user_id == user.id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    history = db.query(VersionHistory).filter(
        VersionHistory.project_id == project_id
    ).order_by(VersionHistory.created_at.desc()).all()

    return [
        {
            "id": h.id,
            "version_type": h.version_type,
            "version_label": h.version_label,
            "created_at": h.created_at,
        }
        for h in history
    ]
