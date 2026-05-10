import os
import re
from typing import Optional
from datetime import datetime


def export_docx(project: dict, sections: list[dict], references: list[str], include_ai_disclosure: bool = False) -> str:
    try:
        from docx import Document
        from docx.shared import Pt, Inches
        from docx.enum.text import WD_ALIGN_PARAGRAPH

        doc = Document()
        doc.add_heading(project.get("title", "Document"), 0)

        meta = doc.add_paragraph()
        meta.add_run(f"Document Type: {project.get('document_type', '')}\n").bold = False
        meta.add_run(f"Referencing Style: {project.get('referencing_style', 'Harvard')}\n")
        meta.add_run(f"Generated: {datetime.now().strftime('%d %B %Y')}")

        doc.add_page_break()

        for section in sorted(sections, key=lambda s: s.get("section_order", 0)):
            if section.get("content"):
                doc.add_heading(section["title"], level=1)
                for para in section["content"].split("\n\n"):
                    if para.strip():
                        doc.add_paragraph(para.strip())

        if references:
            doc.add_page_break()
            doc.add_heading("References", level=1)
            for ref in references:
                p = doc.add_paragraph(style="List Number")
                p.add_run(ref)

        if include_ai_disclosure:
            doc.add_page_break()
            doc.add_heading("AI Use Disclosure", level=1)
            doc.add_paragraph(
                "AI tools were used to support planning, structure, grammar improvement, and citation organisation. "
                "The argument, source selection, final editing, and submitted content were reviewed and approved by the author."
            )

        os.makedirs("./storage/exports", exist_ok=True)
        filename = f"./storage/exports/project_{project['id']}_{datetime.now().strftime('%Y%m%d_%H%M%S')}.docx"
        doc.save(filename)
        return filename
    except Exception as e:
        return f"[DOCX export error: {e}]"


def export_pdf(project: dict, sections: list[dict], references: list[str], include_ai_disclosure: bool = False) -> str:
    try:
        from reportlab.lib.pagesizes import A4
        from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, PageBreak
        from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
        from reportlab.lib.units import cm

        os.makedirs("./storage/exports", exist_ok=True)
        filename = f"./storage/exports/project_{project['id']}_{datetime.now().strftime('%Y%m%d_%H%M%S')}.pdf"

        doc = SimpleDocTemplate(filename, pagesize=A4, topMargin=2*cm, bottomMargin=2*cm)
        styles = getSampleStyleSheet()
        story = []

        story.append(Paragraph(project.get("title", "Document"), styles["Title"]))
        story.append(Spacer(1, 0.5*cm))
        story.append(Paragraph(f"Generated: {datetime.now().strftime('%d %B %Y')}", styles["Normal"]))
        story.append(PageBreak())

        for section in sorted(sections, key=lambda s: s.get("section_order", 0)):
            if section.get("content"):
                story.append(Paragraph(section["title"], styles["Heading1"]))
                story.append(Spacer(1, 0.3*cm))
                for para in section["content"].split("\n\n"):
                    if para.strip():
                        story.append(Paragraph(para.strip(), styles["Normal"]))
                        story.append(Spacer(1, 0.2*cm))

        if references:
            story.append(PageBreak())
            story.append(Paragraph("References", styles["Heading1"]))
            story.append(Spacer(1, 0.3*cm))
            for ref in references:
                story.append(Paragraph(ref, styles["Normal"]))
                story.append(Spacer(1, 0.1*cm))

        if include_ai_disclosure:
            story.append(PageBreak())
            story.append(Paragraph("AI Use Disclosure", styles["Heading1"]))
            story.append(Paragraph(
                "AI tools were used to support planning, structure, grammar improvement, and citation organisation. "
                "The argument, source selection, final editing, and submitted content were reviewed and approved by the author.",
                styles["Normal"]
            ))

        doc.build(story)
        return filename
    except Exception as e:
        return f"[PDF export error: {e}]"
