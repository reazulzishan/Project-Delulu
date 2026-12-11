import asyncio
import io
from datetime import date, timedelta

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_session_factory
from app.core.security import hash_password
from app.core.storage import StorageService, get_storage
from app.models.commercial import DocumentTemplate, Plan, Subscription
from app.models.documents import (
    Document,
    DocumentCategory,
    DocumentFile,
    DocumentProcessingJob,
    DocumentTag,
    DocumentVersion,
)
from app.models.practice import ActivityLog, CaseParty, Client, Hearing, LegalCase, Task
from app.models.tenancy import Membership, Organization, User
from app.workers.tasks import process_document_bldi_async

DEFAULT_CATEGORIES = [
    ("CASE_DOCS", "Case Documents", "মামলার নথিপত্র", ["Petition", "Plaint", "Written Statement", "Vakalatnama"]),
    ("COURT_DOCS", "Court Documents", "আদালতের নথিপত্র", ["Order", "Judgment", "Decree", "Summons"]),
    ("IDENTITY_DOCS", "Identity Documents", "পরিচয়পত্র", ["NID", "Authorization", "Passport"]),
    ("LAND_DOCS", "Land Documents", "জমি ও ভূমি দলিল", ["Deed", "Khatian", "Mutation", "Dag Map"]),
    ("EVIDENCE", "Evidence", "সাক্ষ্য ও প্রমাণ", ["Affidavit", "Exhibit", "FIR", "Medical Report"]),
    ("FINANCIAL_DOCS", "Financial Documents", "আর্থিক নথিপত্র", ["Court Fee Challan", "Receipt", "Invoice"]),
    ("OTHER", "Other", "অন্যান্য", ["Correspondence", "Misc"]),
]

DEFAULT_PLANS = [
    ("FREE", "Free Starter", 0, 3, 1024, 50, 50, {"ldms": True, "cause_list": True, "bldi_ai": "Limited"}),
    ("PROFESSIONAL", "Professional Advocate", 2500, 10, 10240, 500, 500, {"ldms": True, "cause_list": True, "bldi_ai": True, "whatsapp_reminders": True}),
    ("CHAMBER", "Chamber Enterprise", 7500, 50, 102400, 3000, 3000, {"ldms": True, "cause_list": True, "bldi_ai": True, "priority_ocr": True, "dedicated_backups": True}),
]

DEFAULT_TEMPLATES = [
    (
        "TIME_PETITION_BN",
        "Time Petition (সময়ের আবেদন)",
        "সময়ের আবেদন (Time Petition)",
        "Case Documents",
        "bn",
        """বিজ্ঞ {{court_name}} আদালত সমীপে
মামলা নং: {{case_number}}
{{client_name}} ... বাদী / আবেদনকারী
বনাম
{{opposing_party}} ... বিবাদী / প্রতিপক্ষ

বিষয়: পরবর্তী তারিখের জন্য সময়ের আবেদন।

মহোদয়,
বিনীত নিবেদন এই যে, {{case_title}} মোকদ্দমায় অদ্য {{next_hearing_date}} তারিখে শুনানির দিন ধার্য ছিল। প্রয়োজনীয় দলিলপত্র (খতিয়ান ও নকল) সংগ্রহের জন্য আমাদের আরও কিছু সময় প্রয়োজন।

অতএব, বিজ্ঞ আদালতের নিকট প্রার্থনা এই যে, ন্যায়বিচারের স্বার্থে অত্র মোকদ্দমায় পরবর্তী তারিখ ধার্য করিয়া বাধিত করিবেন।

নিবেদক,
{{chamber_name}}""",
        ["court_name", "case_number", "client_name", "opposing_party", "next_hearing_date"],
    ),
    (
        "LEGAL_NOTICE_EN",
        "Legal Notice (Section 80 / Demand)",
        "আইনি নোটিশ (Legal Notice)",
        "Case Documents",
        "en",
        """LEGAL NOTICE
From: {{chamber_name}}
On behalf of: {{client_name}} (Address: {{client_address}}, NID: {{client_nid}})
To: {{opposing_party}}

Reference Case / Matter: {{case_number}} — {{case_title}}
Court: {{court_name}}
Applicable Law: {{applicable_acts}}

Sir/Madam,
Under instructions from our client {{client_name}}, you are hereby notified to comply with the lawful obligations concerning the above-referenced matter within 15 (fifteen) days of receipt of this notice, failing which our client shall be constrained to pursue appropriate legal remedies before {{court_name}}.

Yours faithfully,
{{chamber_name}}""",
        ["chamber_name", "client_name", "opposing_party", "case_number", "court_name"],
    ),
]


def _make_sample_pdf_bytes(text_lines: list[str]) -> bytes:
    """Create a valid minimal PDF containing searchable UTF-8 / ASCII text lines."""
    # Use pypdf or clean minimal PDF 1.4 stream with readable text
    content_ops = ["BT", "/F1 11 Tf", "50 760 Td", "14 TL"]
    for ln in text_lines:
        safe = ln.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")
        content_ops.append(f"({safe}) Tj T*")
    content_ops.append("ET")
    stream = "\n".join(content_ops).encode("latin-1", errors="ignore")

    objs = [
        b"1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n",
        b"2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n",
        b"3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >> endobj\n",
        b"4 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n",
        f"5 0 obj << /Length {len(stream)} >> stream\n".encode("ascii") + stream + b"\nendstream endobj\n",
    ]
    buf = io.BytesIO()
    buf.write(b"%PDF-1.4\n")
    offsets = []
    for o in objs:
        offsets.append(buf.tell())
        buf.write(o)
    xref_pos = buf.tell()
    buf.write(f"xref\n0 {len(objs) + 1}\n0000000000 65535 f \n".encode("ascii"))
    for off in offsets:
        buf.write(f"{off:010d} 00000 n \n".encode("ascii"))
    buf.write(f"trailer << /Size {len(objs) + 1} /Root 1 0 R >>\nstartxref\n{xref_pos}\n%%EOF\n".encode("ascii"))
    return buf.getvalue()


async def seed_database(db: AsyncSession) -> None:
    # 1. Seed system document categories
    for code, name, name_bn, subtypes in DEFAULT_CATEGORIES:
        exists = (
            await db.execute(
                select(DocumentCategory).where(
                    DocumentCategory.organization_id.is_(None), DocumentCategory.code == code
                )
            )
        ).scalars().first()
        if not exists:
            db.add(
                DocumentCategory(
                    organization_id=None,
                    code=code,
                    name=name,
                    name_bn=name_bn,
                    subtypes=subtypes,
                    is_system=True,
                )
            )

    # 2. Seed SaaS plans
    for code, name, price, seats, storage_mb, ocr_pages, ai_credits, feats in DEFAULT_PLANS:
        exists = (await db.execute(select(Plan).where(Plan.code == code))).scalars().first()
        if not exists:
            db.add(
                Plan(
                    code=code,
                    name=name,
                    price_bdt_monthly=price,
                    max_seats=seats,
                    max_storage_mb=storage_mb,
                    monthly_ocr_pages=ocr_pages,
                    monthly_ai_credits=ai_credits,
                    features=feats,
                )
            )

    # 3. Seed system legal templates
    for code, name, name_bn, cat, loc, body, req_fields in DEFAULT_TEMPLATES:
        exists = (
            await db.execute(
                select(DocumentTemplate).where(
                    DocumentTemplate.organization_id.is_(None), DocumentTemplate.code == code
                )
            )
        ).scalars().first()
        if not exists:
            db.add(
                DocumentTemplate(
                    organization_id=None,
                    code=code,
                    name=name,
                    name_bn=name_bn,
                    category=cat,
                    locale=loc,
                    body_template=body,
                    required_fields=req_fields,
                    is_system=True,
                )
            )

    await db.flush()

    # 4. Seed Demo Chamber (idempotent)
    existing_org = (
        await db.execute(select(Organization).where(Organization.slug == "rahman-associates"))
    ).scalars().first()
    if existing_org:
        await db.commit()
        return

    org = Organization(
        name="Rahman & Associates Chambers",
        name_bn="রহমান অ্যান্ড অ্যাসোসিয়েটস চেম্বার্স",
        slug="rahman-associates",
        bar_association="Dhaka Bar Association & Supreme Court Bar",
        district="Dhaka",
        default_locale="bn",
    )
    db.add(org)
    await db.flush()

    pro_plan = (await db.execute(select(Plan).where(Plan.code == "PROFESSIONAL"))).scalars().first()
    if pro_plan:
        db.add(Subscription(organization_id=org.id, plan_id=pro_plan.id, status="ACTIVE"))

    pw_hash = hash_password("MuhuriOS@2026")
    u_admin = User(
        email="admin@rahmanlaw.bd",
        phone="+8801711000001",
        password_hash=pw_hash,
        full_name="Barrister Tariq Rahman",
        full_name_bn="ব্যারিস্টার তারিক রহমান",
    )
    u_lawyer = User(
        email="advocate@rahmanlaw.bd",
        phone="+8801711000002",
        password_hash=pw_hash,
        full_name="Advocate Nusrat Jahan",
        full_name_bn="অ্যাডভোকেট নুসরাত জাহান",
    )
    u_muhuri = User(
        email="muhuri@rahmanlaw.bd",
        phone="+8801711000003",
        password_hash=pw_hash,
        full_name="Kamrul Hasan (Senior Muhuri)",
        full_name_bn="কামরুল হাসান (সিনিয়র মুহুরী)",
    )
    u_client = User(
        email="client@rahmanlaw.bd",
        phone="+8801711000004",
        password_hash=pw_hash,
        full_name="Md. Abdul Karim",
        full_name_bn="মোঃ আব্দুল করিম",
    )
    db.add_all([u_admin, u_lawyer, u_muhuri, u_client])
    await db.flush()

    db.add_all(
        [
            Membership(organization_id=org.id, user_id=u_admin.id, role="ADMIN", title="Head of Chamber"),
            Membership(organization_id=org.id, user_id=u_lawyer.id, role="LAWYER", title="Senior Advocate"),
            Membership(organization_id=org.id, user_id=u_muhuri.id, role="MUHURI", title="Senior Court Clerk"),
            Membership(organization_id=org.id, user_id=u_client.id, role="CLIENT", title="Client Portal User"),
        ]
    )

    c1 = Client(
        organization_id=org.id,
        full_name="Md. Abdul Karim",
        full_name_bn="মোঃ আব্দুল করিম",
        client_type="INDIVIDUAL",
        phone="+8801812345678",
        email="client@rahmanlaw.bd",
        nid_number="1985269123456",
        address="House 14, Road 7, Dhanmondi, Dhaka",
        portal_user_id=u_client.id,
        created_by=u_muhuri.id,
    )
    c2 = Client(
        organization_id=org.id,
        full_name="Padma Agro Industries Ltd.",
        full_name_bn="পদ্মা অ্যাগ্রো ইন্ডাস্ট্রিজ লিঃ",
        client_type="CORPORATE",
        phone="+8801911223344",
        email="legal@padmaagro.bd",
        address="Motijheel C/A, Dhaka-1000",
        created_by=u_admin.id,
    )
    db.add_all([c1, c2])
    await db.flush()

    today = date.today()
    case1 = LegalCase(
        organization_id=org.id,
        client_id=c1.id,
        case_number="TS-412/2025",
        title="Md. Abdul Karim vs. Rafiqul Islam — Land Title & Mutation Suit",
        title_bn="মোঃ আব্দুল করিম বনাম রফিকুল ইসলাম — জমি ও খতিয়ান স্বত্ব মোকদ্দমা",
        court_tier="JOINT_DISTRICT_JUDGE",
        court_name="Joint District Judge Court, 2nd Court, Dhaka",
        court_district="Dhaka",
        case_type="CIVIL",
        opposing_party="Rafiqul Islam & Others",
        applicable_acts="Specific Relief Act 1877, Sec 42; State Acquisition and Tenancy Act 1950",
        filing_date=today - timedelta(days=90),
        stage="HEARING",
        status="ACTIVE",
        assigned_lawyer_id=u_lawyer.id,
        assigned_muhuri_id=u_muhuri.id,
        next_hearing_date=today,
        created_by=u_muhuri.id,
    )
    case2 = LegalCase(
        organization_id=org.id,
        client_id=c2.id,
        case_number="GR-889/2025",
        title="State vs. Padma Agro Director — Anticipatory Bail Petition",
        title_bn="রাষ্ট্র বনাম পদ্মা অ্যাগ্রো পরিচালক — আগাম জামিন দরখাস্ত",
        court_tier="CMM_COURT",
        court_name="Chief Metropolitan Magistrate Court, Dhaka",
        court_district="Dhaka",
        case_type="CRIMINAL",
        opposing_party="The State",
        applicable_acts="Code of Criminal Procedure (CrPC) Section 498 / Penal Code 420",
        filing_date=today - timedelta(days=30),
        stage="BAIL_HEARING",
        status="ACTIVE",
        assigned_lawyer_id=u_lawyer.id,
        assigned_muhuri_id=u_muhuri.id,
        next_hearing_date=today + timedelta(days=2),
        created_by=u_muhuri.id,
    )
    db.add_all([case1, case2])
    await db.flush()

    db.add_all(
        [
            CaseParty(organization_id=org.id, case_id=case1.id, role="PLAINTIFF", name="Md. Abdul Karim", is_our_client=True),
            CaseParty(organization_id=org.id, case_id=case1.id, role="DEFENDANT", name="Rafiqul Islam", is_our_client=False),
        ]
    )

    h1 = Hearing(
        organization_id=org.id,
        case_id=case1.id,
        hearing_date=today,
        court_room="Court Room 204, Dhaka Judge Court",
        serial_number="SL-14",
        purpose="Documentary Evidence & RS Khatian Verification",
        status="SCHEDULED",
        recorded_by=u_muhuri.id,
    )
    h2 = Hearing(
        organization_id=org.id,
        case_id=case2.id,
        hearing_date=today + timedelta(days=2),
        court_room="CMM Court Room 5",
        serial_number="SL-07",
        purpose="Bail Confirmation Hearing (Section 498 CrPC)",
        status="SCHEDULED",
        recorded_by=u_muhuri.id,
    )
    db.add_all([h1, h2])
    await db.flush()

    db.add_all(
        [
            Task(
                organization_id=org.id,
                case_id=case1.id,
                hearing_id=h1.id,
                title="Collect certified copy of RS Khatian 4512 & Mutation Deed",
                priority="HIGH",
                status="IN_PROGRESS",
                due_date=today,
                assigned_to_id=u_muhuri.id,
                created_by=u_lawyer.id,
            ),
            Task(
                organization_id=org.id,
                case_id=case2.id,
                hearing_id=h2.id,
                title="Verify Vakalatnama and bail bond draft before CMM hearing",
                priority="URGENT",
                status="TODO",
                due_date=today + timedelta(days=1),
                assigned_to_id=u_lawyer.id,
                created_by=u_admin.id,
            ),
        ]
    )

    # Seed sample searchable land document & run BLDI OCR so AI search works out of the box
    pdf_bytes = _make_sample_pdf_bytes(
        [
            "Joint District Judge Court, Dhaka",
            "Case No: TS-412/2025",
            "Md. Abdul Karim vs Rafiqul Islam",
            "Land Title Deed and RS Khatian Record",
            "Khatian No: 4512 | Dag No: 1128 | Mouza: Dhanmondi",
            f"Next Date: {today.isoformat()}",
            "Order: Certified copy of land mutation deed verified for hearing.",
        ]
    )
    storage = get_storage()
    checksum = StorageService.compute_sha256(pdf_bytes)

    doc1 = Document(
        organization_id=org.id,
        case_id=case1.id,
        client_id=c1.id,
        document_name="RS Khatian 4512 & Land Deed (জমির খতিয়ান দলিল)",
        document_type="Khatian",
        category="Land Documents",
        description="Certified RS Khatian and Mutation deed for Dhanmondi plot",
        created_by=u_muhuri.id,
        current_version_number=1,
        processing_status="UPLOADED",
        review_status="PENDING",
        lifecycle_status="ACTIVE",
    )
    db.add(doc1)
    await db.flush()

    orig_key = StorageService.build_original_key(org.id, case1.id, doc1.id, "pdf")
    v1_key = StorageService.build_version_key(org.id, case1.id, doc1.id, 1, "pdf")
    storage.put_bytes(orig_key, pdf_bytes, "application/pdf")
    storage.put_bytes(v1_key, pdf_bytes, "application/pdf")

    ver1 = DocumentVersion(
        organization_id=org.id,
        document_id=doc1.id,
        version_number=1,
        version_label="v1 Uploaded",
        storage_key=v1_key,
        mime_type="application/pdf",
        file_size=len(pdf_bytes),
        checksum_sha256=checksum,
        uploaded_by=u_muhuri.id,
    )
    db.add(ver1)
    await db.flush()
    doc1.current_version_id = ver1.id

    db.add_all(
        [
            DocumentFile(
                organization_id=org.id,
                document_id=doc1.id,
                document_version_id=ver1.id,
                file_role="ORIGINAL",
                storage_key=orig_key,
                checksum_sha256=checksum,
                file_size=len(pdf_bytes),
                mime_type="application/pdf",
            ),
            DocumentFile(
                organization_id=org.id,
                document_id=doc1.id,
                document_version_id=ver1.id,
                file_role="VERSION",
                storage_key=v1_key,
                checksum_sha256=checksum,
                file_size=len(pdf_bytes),
                mime_type="application/pdf",
            ),
            DocumentTag(organization_id=org.id, document_id=doc1.id, tag="জমি"),
            DocumentTag(organization_id=org.id, document_id=doc1.id, tag="khatian"),
            DocumentTag(organization_id=org.id, document_id=doc1.id, tag="land"),
            DocumentProcessingJob(
                organization_id=org.id,
                document_id=doc1.id,
                document_version_id=ver1.id,
                status="QUEUED",
            ),
            ActivityLog(
                organization_id=org.id,
                case_id=case1.id,
                actor_id=u_muhuri.id,
                action="CASE_CREATED",
                entity_type="CASE",
                entity_id=case1.id,
                summary="Case TS-412/2025 registered for Md. Abdul Karim",
            ),
            ActivityLog(
                organization_id=org.id,
                case_id=case1.id,
                actor_id=u_muhuri.id,
                action="DOCUMENT_UPLOADED",
                entity_type="DOCUMENT",
                entity_id=doc1.id,
                summary="Uploaded RS Khatian 4512 & Land Deed (v1) awaiting Lawyer review",
            ),
        ]
    )
    await db.commit()

    # Run BLDI OCR & extraction on seeded land document
    await process_document_bldi_async(db, org.id, doc1.id, ver1.id)


async def main() -> None:
    factory = get_session_factory()
    async with factory() as db:
        await seed_database(db)
    print("[MuhuriOS Seed] Completed successfully.")


if __name__ == "__main__":
    asyncio.run(main())
