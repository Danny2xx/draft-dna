"""
AI Service — wraps OpenAI calls with mock fallback.
Set MOCK_AI=false and provide OPENAI_API_KEY in .env to use real AI.
"""
import json
import random
from typing import Optional
from app.core.config import settings


def _use_mock() -> bool:
    return settings.MOCK_AI or not settings.OPENAI_API_KEY


def _openai_client():
    from openai import OpenAI
    return OpenAI(api_key=settings.OPENAI_API_KEY)


def _chat(system_prompt: str, user_prompt: str, max_tokens: int = 1500) -> str:
    if _use_mock():
        return _mock_response(user_prompt)
    client = _openai_client()
    response = client.chat.completions.create(
        model="gpt-4.1",
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
        max_tokens=max_tokens,
    )
    return response.choices[0].message.content


def _mock_response(prompt: str) -> str:
    return f"[MOCK AI RESPONSE]\n\nThis is a placeholder response. Set MOCK_AI=false and add your OPENAI_API_KEY to get real AI responses.\n\nPrompt received: {prompt[:100]}..."


def analyse_writing_style(text_samples: list[str]) -> dict:
    if _use_mock():
        return {
            "tone": "Semi-formal and clear",
            "sentence_style": "Medium-length, direct explanations",
            "vocabulary_level": "Simple academic language",
            "formality_level": "Semi-formal",
            "paragraph_style": "Topic sentence followed by examples",
            "explanation_style": "Step-by-step with practical examples",
            "argument_style": "Explains concepts first, then links to practical use",
            "transition_style": "Clear signposting with connective phrases",
            "use_of_examples": "Regular use of concrete examples",
            "strengths": "Makes technical ideas easy to understand. Uses clear, accessible language. Structures arguments logically.",
            "weaknesses": "Sometimes needs stronger critical analysis. Conclusions can be more tightly linked to arguments.",
            "banned_phrases": ["it is important to note", "in conclusion", "furthermore", "in today's world", "due to the fact that"],
            "preferred_style_notes": "Keep wording clear and direct. Avoid overly complex academic phrasing. Use examples to ground abstract ideas.",
            "sample_paragraph": "Machine learning models are useful in finance because they can process large amounts of data quickly. For example, a bank can use a model to detect fraud in real time by flagging unusual transactions. This makes the process faster and more reliable than manual review.",
        }

    combined_text = "\n\n---\n\n".join(text_samples[:5])
    system = """You are a writing style analyst. Analyse the provided writing samples and return a JSON object with these exact keys:
tone, sentence_style, vocabulary_level, formality_level, paragraph_style, explanation_style, argument_style, transition_style, use_of_examples, strengths, weaknesses, banned_phrases (array), preferred_style_notes, sample_paragraph.
Return only valid JSON."""
    prompt = f"Analyse these writing samples:\n\n{combined_text[:8000]}"
    raw = _chat(system, prompt, max_tokens=800)
    try:
        return json.loads(raw)
    except Exception:
        return {"error": "Could not parse style profile", "raw": raw}


def generate_outline(
    topic: str, document_type: str, word_count: int,
    brief_text: str, rubric_text: str, user_notes: str,
    referencing_style: str, main_argument: str,
) -> dict:
    if _use_mock():
        sections = _mock_outline(document_type, word_count)
        return {"sections": sections, "summary": f"Outline for: {topic}"}

    system = """You are an academic writing expert. Generate a structured outline as JSON with this format:
{"sections": [{"title": "...", "word_count": 300, "purpose": "...", "marking_criteria": "...", "suggested_sources": "..."}], "summary": "..."}
Return only valid JSON."""
    prompt = f"""Generate an outline for a {document_type} ({word_count} words) on: {topic}
Main argument: {main_argument}
Notes: {user_notes}
Brief: {brief_text[:1000] if brief_text else 'None'}
Referencing: {referencing_style}"""
    raw = _chat(system, prompt, max_tokens=1000)
    try:
        return json.loads(raw)
    except Exception:
        return {"sections": _mock_outline(document_type, word_count), "summary": topic}


def generate_section(
    section_title: str, section_purpose: str, word_count: int,
    user_notes: str, main_argument: str, style_profile: dict,
    source_chunks: list[dict], referencing_style: str, topic: str,
) -> dict:
    if _use_mock():
        return _mock_section_draft(section_title, word_count, source_chunks, referencing_style)

    sources_text = "\n\n".join(
        f"[Source: {c.get('source_title', 'Unknown')} ({c.get('author', 'Anon')}, {c.get('year', 'n.d.')})]:\n{c['text']}"
        for c in source_chunks[:5]
    )

    system = f"""You are a writing assistant. Write in this style: {json.dumps(style_profile)}.
Only cite sources provided. Never invent references. If a claim has no source, flag it as [UNSUPPORTED CLAIM].
Return JSON: {{"content": "...", "citations_used": [{{"source_title": "...", "claim": "...", "in_text": "...", "confidence": "High/Medium/Low"}}], "unsupported_claims": ["..."]}}"""

    prompt = f"""Write the "{section_title}" section (~{word_count} words) for a {referencing_style} paper on: {topic}
Purpose: {section_purpose}
User notes: {user_notes}
Main argument: {main_argument}
Available sources:\n{sources_text or 'No sources uploaded yet.'}"""

    raw = _chat(system, prompt, max_tokens=1500)
    try:
        return json.loads(raw)
    except Exception:
        return {"content": raw, "citations_used": [], "unsupported_claims": []}


def improve_section(content: str, instruction: str, style_profile: dict) -> str:
    if _use_mock():
        return f"[IMPROVED]\n\n{content}\n\n[Applied: {instruction}]"
    system = f"You are a writing editor. Style profile: {json.dumps(style_profile)}. Apply the user's instruction and return only the improved text."
    return _chat(system, f"Instruction: {instruction}\n\nText:\n{content}", max_tokens=1200)


def check_style_match(content: str, style_profile: dict) -> dict:
    if _use_mock():
        return {
            "match_score": random.randint(72, 92),
            "what_matches": ["Clear sentence structure", "Use of examples", "Direct explanations"],
            "what_doesnt_match": ["Section 2 is more formal than usual", "Some generic academic phrases detected"],
            "suggestions": "Simplify paragraph 2 and replace generic phrases with more direct wording."
        }
    system = "You are a writing style analyst. Return JSON: {match_score: int, what_matches: [], what_doesnt_match: [], suggestions: string}"
    prompt = f"Style profile: {json.dumps(style_profile)}\n\nText to check:\n{content[:3000]}"
    raw = _chat(system, prompt, max_tokens=500)
    try:
        return json.loads(raw)
    except Exception:
        return {"match_score": 75, "what_matches": [], "what_doesnt_match": [], "suggestions": raw}


def generate_quality_report(project_data: dict, sections: list[dict]) -> dict:
    if _use_mock():
        return {
            "writing_style_match": round(random.uniform(75, 92), 1),
            "citation_quality": round(random.uniform(80, 95), 1),
            "rubric_alignment": round(random.uniform(70, 88), 1),
            "structure_score": round(random.uniform(78, 95), 1),
            "clarity_score": round(random.uniform(80, 93), 1),
            "critical_analysis": random.choice(["Strong", "Medium", "Needs improvement"]),
            "unsupported_claims_count": random.randint(0, 4),
            "references_used": len(sections) + random.randint(2, 6),
            "generic_phrases_count": random.randint(0, 5),
            "recommendations": [
                "Add more critical analysis in Section 3",
                "Strengthen citations in the introduction",
                "Make the conclusion more specific to your argument",
            ]
        }
    system = """You are a writing quality assessor. Analyse the draft and return ONLY valid JSON with exactly these keys:
{
  "writing_style_match": <number 0-100>,
  "citation_quality": <number 0-100>,
  "rubric_alignment": <number 0-100>,
  "structure_score": <number 0-100>,
  "clarity_score": <number 0-100>,
  "critical_analysis": <"Strong" | "Medium" | "Needs improvement">,
  "unsupported_claims_count": <integer>,
  "references_used": <integer>,
  "generic_phrases_count": <integer>,
  "recommendations": [<string>, ...]
}
Return only the JSON object, no explanation, no markdown."""
    prompt = f"Project: {json.dumps(project_data)}\nSections: {json.dumps(sections[:3])}"
    raw = _chat(system, prompt, max_tokens=800)
    try:
        cleaned = raw.strip().strip("```json").strip("```").strip()
        return json.loads(cleaned)
    except Exception:
        return {
            "writing_style_match": 75, "citation_quality": 70, "rubric_alignment": 72,
            "structure_score": 78, "clarity_score": 80, "critical_analysis": "Medium",
            "unsupported_claims_count": 0, "references_used": 0, "generic_phrases_count": 0,
            "recommendations": ["Run the report again after generating more sections."],
        }


def generate_authenticity_report(project_data: dict, sections: list[dict], style_profile: dict) -> dict:
    if _use_mock():
        return {
            "style_match_score": round(random.uniform(75, 90), 1),
            "user_input_level": random.choice(["Low", "Medium", "High"]),
            "generic_phrases_count": random.randint(2, 8),
            "generic_phrases": ["it is important to note", "in today's society", "in conclusion"],
            "personal_argument_strength": random.choice(["Low", "Medium", "Strong"]),
            "citation_gaps": random.randint(1, 5),
            "unsupported_claims": random.randint(0, 4),
            "recommendations": [
                "Add your own examples in Section 2",
                "Strengthen personal argument in Section 4",
                "Replace generic phrases in the introduction",
            ]
        }
    system = """You are an authenticity checker. Return ONLY valid JSON with exactly these keys:
{
  "style_match_score": <number 0-100>,
  "user_input_level": <"Low" | "Medium" | "High">,
  "generic_phrases_count": <integer>,
  "generic_phrases": [<string>, ...],
  "personal_argument_strength": <"Low" | "Medium" | "Strong">,
  "citation_gaps": <integer>,
  "unsupported_claims": <integer>,
  "recommendations": [<string>, ...]
}
Return only the JSON object, no explanation, no markdown."""
    prompt = f"Analyse this draft for authenticity and personal input.\nStyle: {json.dumps(style_profile)}\nSections: {json.dumps(sections[:3])}"
    raw = _chat(system, prompt, max_tokens=700)
    try:
        cleaned = raw.strip().strip("```json").strip("```").strip()
        return json.loads(cleaned)
    except Exception:
        return {
            "style_match_score": 75, "user_input_level": "Medium",
            "generic_phrases_count": 0, "generic_phrases": [],
            "personal_argument_strength": "Medium", "citation_gaps": 0,
            "unsupported_claims": 0, "recommendations": ["Run the report again after generating more sections."],
        }


def find_citations_for_claim(claim: str, source_chunks: list[dict], style: str) -> dict:
    if _use_mock():
        if source_chunks:
            chunk = source_chunks[0]
            author = chunk.get("author", "Author")
            year = chunk.get("year", "2024")
            title = chunk.get("source_title", "Source")
            return {
                "found": True,
                "confidence": "High",
                "source_title": title,
                "suggested_revision": f"{claim} ({author}, {year}).",
                "in_text_citation": f"({author}, {year})",
                "reason": "The source directly discusses this topic.",
            }
        return {"found": False, "message": "No approved source supports this claim. Upload a relevant source or rewrite the claim."}
    system = "You are a citation finder. Find which source best supports the claim. Return JSON."
    prompt = f"Claim: {claim}\nSources: {json.dumps(source_chunks[:5])}\nStyle: {style}"
    raw = _chat(system, prompt, max_tokens=400)
    try:
        return json.loads(raw)
    except Exception:
        return {"found": False, "message": raw}


def generate_references(sources: list[dict], style: str) -> list[dict]:
    if _use_mock():
        return [
            {
                "source_id": s.get("id"),
                "reference": _mock_reference(s, style),
                "style": style,
            }
            for s in sources
        ]
    system = f"Generate {style} references. Return JSON array."
    prompt = f"Sources: {json.dumps(sources)}"
    raw = _chat(system, prompt, max_tokens=800)
    try:
        return json.loads(raw)
    except Exception:
        return []


# ─── Mock helpers ────────────────────────────────────────────────────────────

def _mock_outline(document_type: str, word_count: int) -> list[dict]:
    sections = [
        {"title": "Introduction", "word_count": max(200, word_count // 10), "purpose": "Introduce the topic, state the argument, and outline the structure.", "marking_criteria": "Clear focus and direction", "suggested_sources": "Background reading"},
        {"title": "Background and Literature", "word_count": word_count // 5, "purpose": "Provide context and review relevant theory and evidence.", "marking_criteria": "Breadth of reading, source quality", "suggested_sources": "Academic sources"},
        {"title": "Main Analysis", "word_count": word_count // 3, "purpose": "Apply theory and evidence to the main argument.", "marking_criteria": "Critical analysis, source use", "suggested_sources": "Primary sources"},
        {"title": "Discussion and Critical Evaluation", "word_count": word_count // 4, "purpose": "Evaluate strengths, weaknesses, and implications.", "marking_criteria": "Depth of critical thinking", "suggested_sources": "Comparative sources"},
        {"title": "Recommendations", "word_count": word_count // 8, "purpose": "Propose evidence-based recommendations.", "marking_criteria": "Practical application", "suggested_sources": "Policy/industry reports"},
        {"title": "Conclusion", "word_count": word_count // 10, "purpose": "Summarise key findings and link back to the argument.", "marking_criteria": "Clarity and synthesis", "suggested_sources": "None needed"},
    ]
    return sections


def _mock_section_draft(title: str, word_count: int, source_chunks: list[dict], style: str) -> dict:
    author = "Author"
    year = "2024"
    if source_chunks:
        author = source_chunks[0].get("author", "Author")
        year = source_chunks[0].get("year", "2024")

    content = f"""{title}

This section explores the key themes relevant to the topic at hand. Research in this area has grown significantly in recent years, with scholars highlighting both the opportunities and the challenges involved.

According to {author} ({year}), the field has developed considerably over the past decade. Several key factors have driven this development, including technological advancement, changing regulatory environments, and increased stakeholder awareness.

It is also worth considering the practical implications. Studies suggest that organisations which adopt evidence-based approaches tend to perform more effectively in this area. However, it is important to recognise that context matters, and that what works in one setting may not translate directly to another.

Overall, this section demonstrates that the topic requires careful consideration of multiple perspectives. The following sections will build on these foundations to develop a more detailed analysis."""

    citations_used = []
    if source_chunks:
        citations_used = [{
            "source_title": source_chunks[0].get("source_title", "Source"),
            "claim": f"The field has developed considerably over the past decade",
            "in_text": f"({author}, {year})",
            "confidence": "High"
        }]

    return {
        "content": content,
        "citations_used": citations_used,
        "unsupported_claims": ["organisations which adopt evidence-based approaches tend to perform more effectively"]
    }


def _mock_reference(source: dict, style: str) -> str:
    author = source.get("author", "Unknown Author")
    year = source.get("year", "n.d.")
    title = source.get("title", "Untitled")
    publisher = source.get("publisher", "")
    journal = source.get("journal", "")
    url = source.get("url", "")

    if style == "Harvard":
        return f"{author} ({year}) {title}. {publisher or journal}. {'Available at: ' + url if url else ''}".strip()
    elif style == "APA 7th":
        return f"{author} ({year}). {title}. {publisher or journal}. {'https://' + url if url and not url.startswith('http') else url}".strip()
    elif style == "IEEE":
        return f"[1] {author}, \"{title},\" {journal or publisher}, {year}."
    return f"{author} ({year}). {title}."
