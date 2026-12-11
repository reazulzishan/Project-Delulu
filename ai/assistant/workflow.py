from collections import Counter
from datetime import date, timedelta
from typing import Any, List


def analyze_case_workflow(
    case: dict[str, Any],
    documents: List[dict[str, Any]],
    tasks: List[dict[str, Any]],
    hearings: List[dict[str, Any]],
    checksums: List[tuple[str, str]],
) -> dict[str, Any]:
    """Smart Workflow Assistant: flags missing docs, pending reviews, prep gaps & duplicates. Never auto-sets deadlines."""
    alerts: List[dict[str, Any]] = []

    doc_types = {d.get("document_type", "").lower() for d in documents}
    doc_cats = {d.get("category", "").lower() for d in documents}

    # 1. Missing essential legal documents
    if not any(k in doc_types for k in ("petition", "plaint")):
        alerts.append(
            {
                "type": "MISSING_DOCUMENT",
                "severity": "HIGH",
                "title": "Missing Petition / Plaint (আরজি/দরখাস্ত অনুপস্থিত)",
                "recommendation": "Upload the signed Plaint or Petition under 'Case Documents'.",
            }
        )
    if "identity documents" not in doc_cats and "nid" not in doc_types:
        alerts.append(
            {
                "type": "MISSING_DOCUMENT",
                "severity": "MEDIUM",
                "title": "Missing Client NID / Authorization (পরিচয়পত্র অনুপস্থিত)",
                "recommendation": "Collect and upload client NID and signed Vakalatnama under 'Identity Documents'.",
            }
        )

    # 2. Pending lawyer document reviews
    pending_reviews = [d for d in documents if d.get("review_status") == "PENDING"]
    if pending_reviews:
        alerts.append(
            {
                "type": "PENDING_REVIEW",
                "severity": "HIGH",
                "title": f"{len(pending_reviews)} document(s) awaiting Lawyer verification",
                "recommendation": "Assigned Lawyer should verify or request corrections before the next hearing.",
                "document_ids": [d["id"] for d in pending_reviews],
            }
        )

    # 3. Upcoming hearing without completed prep tasks
    today = date.today()
    upcoming = [
        h
        for h in hearings
        if h.get("status") == "SCHEDULED"
        and h.get("hearing_date") is not None
        and today <= h["hearing_date"] <= today + timedelta(days=7)
    ]
    open_tasks = [t for t in tasks if t.get("status") != "DONE"]
    if upcoming and not tasks:
        alerts.append(
            {
                "type": "UPCOMING_HEARING_PREP",
                "severity": "HIGH",
                "title": f"Upcoming hearing on {upcoming[0]['hearing_date']} has no prep tasks",
                "recommendation": "Create a Muhuri hearing-prep checklist task (user confirmation required; MuhuriOS never auto-sets legal deadlines).",
            }
        )
    elif upcoming and open_tasks:
        alerts.append(
            {
                "type": "OPEN_PREP_TASKS",
                "severity": "MEDIUM",
                "title": f"{len(open_tasks)} open task(s) before hearing on {upcoming[0]['hearing_date']}",
                "recommendation": "Review open tasks with the assigned Muhuri before court day.",
            }
        )

    # 4. Incomplete case metadata
    missing_fields = [
        f
        for f in ("assigned_lawyer_id", "assigned_muhuri_id", "opposing_party", "next_hearing_date")
        if not case.get(f)
    ]
    if missing_fields:
        alerts.append(
            {
                "type": "INCOMPLETE_CASE_RECORD",
                "severity": "LOW",
                "title": f"Incomplete case fields: {', '.join(missing_fields)}",
                "recommendation": "Complete staff assignment and opposing party details for full case readiness.",
            }
        )

    # 5. Duplicate uploads by SHA-256 checksum
    counts = Counter(chk for _, chk in checksums if chk)
    dupes = [chk for chk, cnt in counts.items() if cnt > 1]
    if dupes:
        alerts.append(
            {
                "type": "DUPLICATE_UPLOAD",
                "severity": "MEDIUM",
                "title": f"{len(dupes)} duplicate file checksum(s) detected in this case",
                "recommendation": "Archive redundant uploads or upload revisions as new versions of the original document.",
            }
        )

    completeness = max(20, 100 - len(alerts) * 15)
    return {
        "case_id": case["id"],
        "case_completeness_score": completeness,
        "alerts": alerts,
        "guardrail_note": "Workflow Assistant highlights gaps only. Legal deadlines and filings require explicit human confirmation.",
    }
