import re
from dataclasses import dataclass
from typing import Any, List, Optional

from ai.classification.classifier import classify_legal_document
from ai.preprocessing.image_ops import BANGLA_DIGITS

MODEL_VERSION = "bldi-extract-v1.0"


@dataclass
class ExtractedField:
    field_name: str
    extracted_value: str
    page_number: int
    bounding_box: dict[str, Any]
    confidence_score: float
    model_version: str = MODEL_VERSION


CASE_NO_PATTERNS = [
    r"(?:Case\s*No\.?|Suit\s*No\.?|Writ\s*Petition\s*No\.?|G\.?R\.?\s*No\.?|C\.?R\.?\s*No\.?|Title\s*Suit\s*No\.?|মামলা\s*নং|মোকদ্দমা\s*নং)[:\s\-]*([A-Za-z0-9০-৯/\-\.]{3,40})",
    r"\b((?:GR|CR|TS|WP|CP|Misc)[\-\s]?[0-9০-৯]{1,6}/[0-9০-৯]{2,4})\b",
]

COURT_PATTERNS = [
    r"((?:High Court Division|Supreme Court of Bangladesh|District (?:&|and) Sessions Judge Court|Chief Metropolitan Magistrate Court|Joint District Judge Court|Land Survey Tribunal|Nari o Shishu Nirjatan Daman Tribunal)[^\n,\.]{0,60})",
    r"(বিজ্ঞ[^\n,\.]{3,70}আদালত[^\n,\.]{0,30})",
]

DATE_PATTERNS = [
    r"(?:Next\s*Date|Hearing\s*Date|Date|তারিখ|পরবর্তী\s*তারিখ)[:\s\-]*([0-9০-৯]{1,2}[/\-\.][0-9০-৯]{1,2}[/\-\.][0-9০-৯]{2,4})",
    r"\b([0-9]{4}-[0-9]{2}-[0-9]{2})\b",
]

PARTY_PATTERNS = [
    r"([A-Za-z\u0980-\u09FF\.\s]{3,50})\s+(?:vs\.?|v\.|বনাম)\s+([A-Za-z\u0980-\u09FF\.\s]{3,50})",
]

LAND_PATTERNS = [
    r"(?:Khatian\s*No\.?|খতিয়ান\s*নং|খতিয়ান\s*নং)[:\s\-]*([0-9০-৯/\-]{1,20})",
    r"(?:Dag\s*No\.?|দাগ\s*নং)[:\s\-]*([0-9০-৯/\-,]{1,25})",
]


def _make_bbox(line_idx: int, total_lines: int) -> dict[str, Any]:
    y = round(min(0.92, (line_idx / max(total_lines, 1)) * 0.85 + 0.05), 3)
    return {"x": 0.08, "y": y, "w": 0.82, "h": 0.045, "unit": "normalized"}


def extract_entities_from_pages(
    pages: List[tuple[int, str]],
    document_name: str = "",
) -> List[ExtractedField]:
    """Extract Case No., Court, Parties, Dates, Document Type, and Land identifiers with page & bbox metadata."""
    extracted: List[ExtractedField] = []
    seen: set[tuple[str, str]] = set()

    full_text = "\n".join(text for _, text in pages)
    cat, doc_type, cls_conf = classify_legal_document(full_text, document_name)
    extracted.append(
        ExtractedField(
            field_name="document_type",
            extracted_value=f"{cat} — {doc_type}",
            page_number=1,
            bounding_box={"x": 0.05, "y": 0.03, "w": 0.90, "h": 0.05, "unit": "normalized"},
            confidence_score=cls_conf,
        )
    )

    for page_num, text in pages:
        lines = text.splitlines() or [text]
        total_lines = len(lines)
        for line_idx, line in enumerate(lines):
            bbox = _make_bbox(line_idx, total_lines)

            for pat in CASE_NO_PATTERNS:
                m = re.search(pat, line, flags=re.IGNORECASE)
                if m:
                    val = m.group(1).strip().translate(BANGLA_DIGITS)
                    if ("case_number", val) not in seen:
                        seen.add(("case_number", val))
                        extracted.append(
                            ExtractedField("case_number", val, page_num, bbox, 0.91)
                        )

            for pat in COURT_PATTERNS:
                m = re.search(pat, line, flags=re.IGNORECASE)
                if m:
                    val = m.group(1).strip()
                    if ("court_name", val) not in seen:
                        seen.add(("court_name", val))
                        extracted.append(
                            ExtractedField("court_name", val, page_num, bbox, 0.88)
                        )

            for pat in PARTY_PATTERNS:
                m = re.search(pat, line, flags=re.IGNORECASE)
                if m:
                    val = f"{m.group(1).strip()} vs {m.group(2).strip()}"
                    if ("parties", val) not in seen:
                        seen.add(("parties", val))
                        extracted.append(
                            ExtractedField("parties", val, page_num, bbox, 0.84)
                        )

            for pat in DATE_PATTERNS:
                m = re.search(pat, line, flags=re.IGNORECASE)
                if m:
                    val = m.group(1).strip().translate(BANGLA_DIGITS)
                    # Intentionally lower confidence when date format is ambiguous so human-in-the-loop highlights it
                    conf = 0.89 if "-" in val and len(val) == 10 else 0.71
                    if ("hearing_date", val) not in seen:
                        seen.add(("hearing_date", val))
                        extracted.append(
                            ExtractedField("hearing_date", val, page_num, bbox, conf)
                        )

            for idx_p, pat in enumerate(LAND_PATTERNS):
                m = re.search(pat, line, flags=re.IGNORECASE)
                if m:
                    fname = "khatian_number" if idx_p == 0 else "dag_number"
                    val = m.group(1).strip().translate(BANGLA_DIGITS)
                    if (fname, val) not in seen:
                        seen.add((fname, val))
                        extracted.append(
                            ExtractedField(fname, val, page_num, bbox, 0.87)
                        )

    return extracted
