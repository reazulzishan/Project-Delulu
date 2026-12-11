from typing import Tuple

CATEGORY_RULES = [
    ("Land Documents", "Khatian", ["khatian", "খতিয়ান", "খতিয়ান", "cs khatian", "rs khatian", "bs khatian", "দাগ নং", "মৌজা"]),
    ("Land Documents", "Deed", ["deed", "দলিল", "সাব-কবলা", "হস্তান্তর", "জমি", "land", "mutation", "নামজারি"]),
    ("Court Documents", "Order", ["order sheet", "আদেশনামা", "আদেশ", "court order", "bail granted", "জামিন মঞ্জুর", "next date"]),
    ("Court Documents", "Judgment", ["judgment", "রায়", "রায়", "decree", "ডিক্রি"]),
    ("Case Documents", "Plaint", ["plaint", "আরজি", "আর্জি", "title suit", "দেওয়ানি মোকদ্দমা"]),
    ("Case Documents", "Petition", ["petition", "দরখাস্ত", "আবেদন", "bail petition", "writ petition", "vakalatnama", "ওকালতনামা"]),
    ("Identity Documents", "NID", ["national id", "nid", "জাতীয় পরিচয়পত্র", "জাতীয় পরিচয়পত্র", "passport"]),
    ("Financial Documents", "Receipt", ["challan", "চালান", "court fee", "কোর্ট ফি", "invoice", "রশিদ"]),
    ("Evidence", "Evidence", ["exhibit", "সাক্ষ্য", "affidavit", "হলফনামা", "f.i.r", "এজাহার"]),
]


def classify_legal_document(text: str, filename_hint: str = "") -> Tuple[str, str, float]:
    """Return (category, document_type, confidence) for bilingual Bangladesh legal documents."""
    haystack = f"{filename_hint} {text}".lower()
    best_cat, best_type, best_hits = "Other", "Other", 0

    for cat, doc_type, keywords in CATEGORY_RULES:
        hits = sum(1 for kw in keywords if kw in haystack)
        if hits > best_hits:
            best_cat, best_type, best_hits = cat, doc_type, hits

    if best_hits == 0:
        return "Case Documents", "Petition", 0.55
    conf = min(0.96, 0.72 + 0.08 * best_hits)
    return best_cat, best_type, round(conf, 2)
