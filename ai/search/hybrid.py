import hashlib
import math
import re
from datetime import datetime, timedelta, timezone
from typing import List, Optional, Tuple

from ai.preprocessing.image_ops import BANGLA_DIGITS

EMBEDDING_DIM = 64

# Bilingual legal synonym / concept expansion for Bangla + English + Banglish queries
CONCEPT_CLUSTERS = {
    "land": {"জমি", "জমিজমা", "ভূমি", "খতিয়ান", "খতিয়ান", "দলিল", "নামজারি", "দাগ", "মৌজা", "land", "khatian", "deed", "mutation", "jomi", "dolil", "title"},
    "bail": {"জামিন", "জামানত", "ফৌজদারি", "bail", "jamin", "crpc", "498", "497", "criminal"},
    "order": {"আদেশ", "আদেশনামা", "রায়", "রায়", "order", "judgment", "decree", "adesh", "adeshnama"},
    "petition": {"দরখাস্ত", "আরজি", "আর্জি", "আবেদন", "ওকালতনামা", "petition", "plaint", "arji", "vakalatnama", "writ"},
    "identity": {"জাতীয়", "পরিচয়পত্র", "nid", "passport", "authorization", "identity"},
    "evidence": {"সাক্ষ্য", "হলফনামা", "এজাহার", "evidence", "affidavit", "exhibit", "fir"},
    "financial": {"কোর্ট ফি", "চালান", "রশিদ", "টাকা", "fee", "challan", "invoice", "financial", "receipt"},
}


def tokenize_bilingual(text: str) -> List[str]:
    norm = text.lower().translate(BANGLA_DIGITS)
    tokens = re.findall(r"[a-z0-9\u0980-\u09ff]+", norm)
    expanded: List[str] = list(tokens)
    for tok in tokens:
        for concept, vocab in CONCEPT_CLUSTERS.items():
            if tok in vocab:
                expanded.append(f"__concept_{concept}")
    return expanded


def generate_embedding(text: str, dim: int = EMBEDDING_DIM) -> List[float]:
    """Generate deterministic L2-normalized multilingual semantic + char n-gram embedding vector."""
    vec = [0.0] * dim
    tokens = tokenize_bilingual(text)
    if not tokens:
        return vec

    features: List[str] = []
    for tok in tokens:
        features.append(tok)
        if not tok.startswith("__concept_") and len(tok) >= 3:
            for i in range(len(tok) - 2):
                features.append(f"ng:{tok[i:i+3]}")

    for feat in features:
        h = hashlib.blake2b(feat.encode("utf-8"), digest_size=8).digest()
        idx = int.from_bytes(h[:4], "big") % dim
        sign = 1.0 if (h[4] & 1) == 0 else -1.0
        weight = 2.4 if feat.startswith("__concept_") else (1.4 if not feat.startswith("ng:") else 0.45)
        vec[idx] += sign * weight

    norm = math.sqrt(sum(v * v for v in vec)) or 1.0
    return [round(v / norm, 6) for v in vec]


def cosine_similarity(a: Optional[List[float]], b: Optional[List[float]]) -> float:
    if not a or not b or len(a) != len(b):
        return 0.0
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a)) or 1.0
    nb = math.sqrt(sum(y * y for y in b)) or 1.0
    return max(0.0, dot / (na * nb))


def parse_nl_query_filters(query: str) -> dict:
    """Parse Bangla & English natural-language temporal and category intents from a query."""
    q_low = query.lower()
    now = datetime.now(timezone.utc)
    uploaded_after: Optional[datetime] = None
    inferred_category: Optional[str] = None

    if any(p in q_low for p in ("গত মাসে", "last month", "গত ৩০ দিন", "past 30 days")):
        uploaded_after = now - timedelta(days=35)
    elif any(p in q_low for p in ("গত সপ্তাহে", "last week", "গত ৭ দিন", "past week")):
        uploaded_after = now - timedelta(days=8)
    elif any(p in q_low for p in ("আজ", "today")):
        uploaded_after = now - timedelta(days=1)

    tokens = set(tokenize_bilingual(query))
    if "__concept_land" in tokens:
        inferred_category = "Land Documents"
    elif "__concept_order" in tokens:
        inferred_category = "Court Documents"
    elif "__concept_identity" in tokens:
        inferred_category = "Identity Documents"
    elif "__concept_evidence" in tokens:
        inferred_category = "Evidence"
    elif "__concept_financial" in tokens:
        inferred_category = "Financial Documents"

    return {
        "uploaded_after": uploaded_after,
        "inferred_category": inferred_category,
        "tokens": tokens,
    }


def hybrid_score(
    query: str,
    query_vec: List[float],
    page_text: str,
    page_vec: Optional[List[float]],
    doc_name: str,
    category: str,
    tags: List[str],
    inferred_category: Optional[str] = None,
) -> Tuple[float, str]:
    """Compute Reciprocal-Rank / Hybrid keyword + concept + vector similarity score and best excerpt."""
    doc_corpus = f"{doc_name} {category} {' '.join(tags)} {page_text}"
    q_tokens = set(tokenize_bilingual(query))
    d_tokens = set(tokenize_bilingual(doc_corpus))

    overlap = len(q_tokens & d_tokens)
    kw_score = overlap / max(len(q_tokens), 1)
    sem_score = cosine_similarity(query_vec, page_vec or generate_embedding(doc_corpus))
    cat_boost = 0.25 if (inferred_category and category == inferred_category) else 0.0

    score = round(0.50 * kw_score + 0.45 * sem_score + cat_boost, 4)

    # Extract concise snippet
    excerpt = page_text.strip()[:260]
    for line in page_text.splitlines():
        if any(t in line.lower() for t in q_tokens if not t.startswith("__concept_")):
            excerpt = line.strip()[:260]
            break
    return score, excerpt
