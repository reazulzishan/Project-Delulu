import io
import re
from typing import Any, List, Tuple

from docx import Document as DocxDocument

PLACEHOLDER_RE = re.compile(r"\{\{\s*([a-zA-Z0-9_]+)\s*\}\}")


def render_legal_template(
    template_body: str,
    variables: dict[str, Any],
) -> Tuple[str, List[str]]:
    """Pre-fill legal template from case/client records and return (rendered_text, missing_fields)."""
    missing: List[str] = []

    def _replace(match: re.Match) -> str:
        key = match.group(1)
        val = variables.get(key)
        if val is None or str(val).strip() == "":
            if key not in missing:
                missing.append(key)
            return f"[MISSING: {key}]"
        return str(val)

    rendered = PLACEHOLDER_RE.sub(_replace, template_body)
    return rendered, missing


def export_draft_to_docx_bytes(title: str, content: str, approved_by: str) -> bytes:
    """Export Lawyer-approved bilingual Bangla/English legal draft into a real DOCX file."""
    doc = DocxDocument()
    doc.add_heading(title, level=1)
    for para in content.split("\n"):
        doc.add_paragraph(para)
    doc.add_paragraph("")
    doc.add_paragraph(f"Approved by Advocate: {approved_by} | Generated via MuhuriOS LDMS")
    buf = io.BytesIO()
    doc.save(buf)
    return buf.getvalue()
