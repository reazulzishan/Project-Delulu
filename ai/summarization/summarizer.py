import difflib
from typing import Any, List, Optional

from ai.extraction.extractor import extract_entities_from_pages

DISCLAIMER_EN = (
    "AI-generated summary for administrative assistance only. This is NOT legal advice. "
    "A licensed Advocate must verify all facts, dates, and citations against original court records."
)
DISCLAIMER_BN = (
    "এটি কেবল প্রশাসনিক সহায়তার জন্য এআই-তৈরি সারসংক্ষেপ; কোনো আইনি পরামর্শ নয়। "
    "আদালতে ব্যবহারের পূর্বে একজন নিবন্ধিত অ্যাডভোকেটকে মূল নথির সাথে সকল তথ্য ও তারিখ যাচাই করতে হবে।"
)


def summarize_document_pages(
    document_id: str,
    document_name: str,
    category: str,
    document_type: str,
    pages: List[tuple[int, str]],
    locale: str = "bn",
    compare_pages: Optional[List[tuple[int, str]]] = None,
    compared_document_name: Optional[str] = None,
) -> dict[str, Any]:
    """Produce structured summary with mandatory page citations and optional diff comparison."""
    extracted = extract_entities_from_pages(pages, document_name)

    case_numbers = sorted({e.extracted_value for e in extracted if e.field_name == "case_number"})
    key_parties = sorted({e.extracted_value for e in extracted if e.field_name == "parties"})
    key_dates = sorted({e.extracted_value for e in extracted if e.field_name == "hearing_date"})
    courts = sorted({e.extracted_value for e in extracted if e.field_name == "court_name"})

    citations: List[dict[str, Any]] = []
    key_points: List[str] = []

    for page_num, text in pages:
        lines = [ln.strip() for ln in text.splitlines() if len(ln.strip()) > 12]
        top_lines = lines[:3]
        for ln in top_lines:
            key_points.append(f"[Page {page_num}] {ln[:220]}")
        citations.append(
            {
                "document_id": document_id,
                "document_name": document_name,
                "page_number": page_num,
                "excerpt": (top_lines[0][:200] if top_lines else text[:200]),
            }
        )

    diff_highlights: List[str] = []
    if compare_pages is not None:
        left_lines = "\n".join(t for _, t in pages).splitlines()
        right_lines = "\n".join(t for _, t in compare_pages).splitlines()
        diff = list(
            difflib.unified_diff(
                left_lines,
                right_lines,
                fromfile=document_name,
                tofile=compared_document_name or "Compared Document",
                lineterm="",
                n=1,
            )
        )
        diff_highlights = diff[:40]

    return {
        "document_type": f"{category} ({document_type})",
        "courts": courts,
        "case_numbers": case_numbers,
        "key_parties": key_parties,
        "key_dates": key_dates,
        "key_points": key_points[:10],
        "diff_highlights": diff_highlights,
        "citations": citations,
        "disclaimer": DISCLAIMER_BN if locale == "bn" else DISCLAIMER_EN,
        "disclaimer_en": DISCLAIMER_EN,
        "disclaimer_bn": DISCLAIMER_BN,
    }
