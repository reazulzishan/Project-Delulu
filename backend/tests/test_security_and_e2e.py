import pytest

from app.core.seed import _make_sample_pdf_bytes


async def _register(client, email: str, full_name: str, chamber_name: str) -> dict:
    r = await client.post(
        "/api/v1/auth/register",
        json={
            "email": email,
            "password": "Password@2026",
            "full_name": full_name,
            "chamber_name": chamber_name,
        },
    )
    assert r.status_code == 201, r.text
    return r.json()


async def _login(client, email: str, password: str = "MuhuriOS@2026") -> dict:
    r = await client.post("/api/v1/auth/login", json={"email": email, "password": password})
    assert r.status_code == 200, r.text
    return r.json()


def _auth(token: str, org_id: str | None = None) -> dict[str, str]:
    headers = {"Authorization": f"Bearer {token}"}
    if org_id:
        headers["X-Organization-Id"] = org_id
    return headers


@pytest.mark.asyncio
async def test_1_unauthenticated_and_tampered_tokens_return_401_403(client):
    # Unauthenticated request
    r = await client.get("/api/v1/cases")
    assert r.status_code == 401

    # Tampered JWT token
    r2 = await client.get("/api/v1/cases", headers=_auth("eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJmYWtlIn0.invalid_sig"))
    assert r2.status_code == 401

    # Valid user attempting to spoof another organization via X-Organization-Id
    org_a = await _register(client, "admin_a@chambera.bd", "Admin A", "Chamber A")
    org_b = await _register(client, "admin_b@chamberb.bd", "Admin B", "Chamber B")
    r3 = await client.get("/api/v1/cases", headers=_auth(org_a["access_token"], org_b["organization"]["id"]))
    assert r3.status_code == 403


@pytest.mark.asyncio
async def test_2_cross_organization_isolation_cases_clients_documents(client):
    org_a = await _register(client, "lead_a@lawA.bd", "Advocate A", "Dhaka Chamber A")
    org_b = await _register(client, "lead_b@lawB.bd", "Advocate B", "Chattogram Chamber B")
    ha = _auth(org_a["access_token"])
    hb = _auth(org_b["access_token"])

    # Org B creates client, case, and uploads document
    cb = (await client.post("/api/v1/clients", headers=hb, json={"full_name": "Secret Client B"})).json()
    case_b = (
        await client.post(
            "/api/v1/cases",
            headers=hb,
            json={
                "client_id": cb["id"],
                "case_number": "SECRET-B-999/2026",
                "title": "Confidential Land Dispute B",
                "court_name": "Chattogram District Judge Court",
            },
        )
    ).json()

    pdf = _make_sample_pdf_bytes(["Confidential Land Deed B", "Khatian No: 9988", "Case No: SECRET-B-999/2026"])
    doc_b = (
        await client.post(
            "/api/v1/documents/upload",
            headers=hb,
            files={"file": ("secret_deed.pdf", pdf, "application/pdf")},
            data={
                "case_id": case_b["id"],
                "document_name": "Secret Deed B",
                "document_type": "Deed",
                "category": "Land Documents",
                "trigger_ai": "true",
            },
        )
    ).json()

    # Org A cannot list, read, update, or download Org B's client, case, or document
    assert len((await client.get("/api/v1/clients", headers=ha)).json()) == 0
    assert (await client.get(f"/api/v1/clients/{cb['id']}", headers=ha)).status_code == 404
    assert (await client.patch(f"/api/v1/clients/{cb['id']}", headers=ha, json={"full_name": "Hacked"})).status_code == 404

    assert len((await client.get("/api/v1/cases", headers=ha)).json()) == 0
    assert (await client.get(f"/api/v1/cases/{case_b['id']}", headers=ha)).status_code == 404
    assert (await client.patch(f"/api/v1/cases/{case_b['id']}", headers=ha, json={"title": "Hacked"})).status_code == 404

    assert len((await client.get("/api/v1/documents", headers=ha)).json()) == 0
    assert (await client.get(f"/api/v1/documents/{doc_b['id']}", headers=ha)).status_code == 404
    assert (await client.get(f"/api/v1/documents/{doc_b['id']}/download-url", headers=ha)).status_code == 404

    # Security proof 6: Hybrid/AI search strictly filters by organization_id (zero cross-tenant leakage)
    search_a = (
        await client.post("/api/v1/ai/search", headers=ha, json={"query": "Secret Deed B Khatian 9988 জমি"})
    ).json()
    assert search_a["total"] == 0

    search_b = (
        await client.post("/api/v1/ai/search", headers=hb, json={"query": "Secret Deed B Khatian 9988 জমি"})
    ).json()
    assert search_b["total"] >= 1
    assert search_b["results"][0]["document_id"] == doc_b["id"]


@pytest.mark.asyncio
async def test_3_muhuri_cannot_approve_or_delete_restricted_lawyer_document(client):
    lawyer = await _login(client, "advocate@rahmanlaw.bd")
    muhuri = await _login(client, "muhuri@rahmanlaw.bd")
    hl = _auth(lawyer["access_token"])
    hm = _auth(muhuri["access_token"])

    cases = (await client.get("/api/v1/cases", headers=hl)).json()
    case_id = cases[0]["id"]

    # Lawyer uploads a restricted document
    pdf = _make_sample_pdf_bytes(["Restricted Lawyer Confidential Memo", "Case No: TS-412/2025"])
    r_up = await client.post(
        "/api/v1/documents/upload",
        headers=hl,
        files={"file": ("my_user_supplied_name.pdf", pdf, "application/pdf")},
        data={
            "case_id": case_id,
            "document_name": "Confidential Defense Strategy",
            "document_type": "Petition",
            "category": "Case Documents",
            "is_restricted": "true",
        },
    )
    assert r_up.status_code == 201
    doc = r_up.json()
    # Verify UUID storage key layout (never user-supplied filename)
    assert "my_user_supplied_name" not in doc["storage_key"]
    assert f"organizations/{lawyer['organization']['id']}/cases/{case_id}/documents/{doc['id']}/versions/v001.pdf" == doc["storage_key"]

    # Muhuri cannot approve or delete the restricted Lawyer document
    assert (
        await client.post(
            f"/api/v1/documents/{doc['id']}/review",
            headers=hm,
            json={"decision": "VERIFIED", "comments": "Trying to self-approve"},
        )
    ).status_code == 403
    assert (await client.delete(f"/api/v1/documents/{doc['id']}", headers=hm)).status_code == 403

    # Lawyer CAN approve it
    r_ok = await client.post(
        f"/api/v1/documents/{doc['id']}/review",
        headers=hl,
        json={"decision": "VERIFIED", "comments": "Approved by Senior Advocate"},
    )
    assert r_ok.status_code == 200
    assert r_ok.json()["review_status"] == "VERIFIED"


@pytest.mark.asyncio
async def test_4_client_isolation_and_explicit_sharing_and_expired_presigned_url(client):
    lawyer = await _login(client, "advocate@rahmanlaw.bd")
    portal_client = await _login(client, "client@rahmanlaw.bd")
    hl = _auth(lawyer["access_token"])
    hc = _auth(portal_client["access_token"])

    # Before sharing, CLIENT sees 0 cases, 0 documents, and 0 AI search results
    assert (await client.get("/api/v1/cases", headers=hc)).json() == []
    assert (await client.get("/api/v1/documents", headers=hc)).json() == []
    assert (await client.post("/api/v1/ai/search", headers=hc, json={"query": "জমি Khatian"})).json()["total"] == 0

    docs = (await client.get("/api/v1/documents", headers=hl)).json()
    target_doc = docs[0]

    # Direct access attempt by CLIENT returns 403
    assert (await client.get(f"/api/v1/documents/{target_doc['id']}", headers=hc)).status_code == 403
    assert (await client.get(f"/api/v1/cases/{target_doc['case_id']}", headers=hc)).status_code == 403

    # Lawyer explicitly shares this document with CLIENT
    r_share = await client.post(
        f"/api/v1/documents/{target_doc['id']}/shares",
        headers=hl,
        json={"shared_with_user_id": portal_client["user"]["id"], "can_download": True, "expires_in_hours": 24},
    )
    assert r_share.status_code == 201

    # Now CLIENT can view the shared document & case
    assert (await client.get(f"/api/v1/documents/{target_doc['id']}", headers=hc)).status_code == 200
    assert len((await client.get("/api/v1/cases", headers=hc)).json()) == 1

    # Security proof 4: Valid presigned URL works, EXPIRED presigned URL fails (403)
    dl_valid = (await client.get(f"/api/v1/documents/{target_doc['id']}/download-url?expires_in=120", headers=hl)).json()
    path_valid = dl_valid["download_url"].replace("http://testserver", "")
    assert (await client.get(path_valid)).status_code == 200

    dl_expired = (await client.get(f"/api/v1/documents/{target_doc['id']}/download-url?expires_in=-10", headers=hl)).json()
    path_expired = dl_expired["download_url"].replace("http://testserver", "")
    assert (await client.get(path_expired)).status_code == 403


@pytest.mark.asyncio
async def test_5_full_vertical_slice_ldms_bldi_ai_and_billing(client):
    muhuri = await _login(client, "muhuri@rahmanlaw.bd")
    lawyer = await _login(client, "advocate@rahmanlaw.bd")
    admin = await _login(client, "admin@rahmanlaw.bd")
    hm = _auth(muhuri["access_token"])
    hl = _auth(lawyer["access_token"])
    ha = _auth(admin["access_token"])

    # 1. Create Client -> 2. Create Case -> 3. Upload Doc v1 -> 4. Assign Lawyer -> 5. Timeline
    cl = (
        await client.post(
            "/api/v1/clients",
            headers=hm,
            json={"full_name": "Salma Begum", "full_name_bn": "সালমা বেগম", "phone": "+8801712000999"},
        )
    ).json()

    cs = (
        await client.post(
            "/api/v1/cases",
            headers=hm,
            json={
                "client_id": cl["id"],
                "case_number": "TS-777/2026",
                "title": "Salma Begum vs. Kabir Mia — Land Mutation Dispute",
                "court_name": "Joint District Judge Court, Dhaka",
                "case_type": "CIVIL",
                "opposing_party": "Kabir Mia",
            },
        )
    ).json()

    pdf = _make_sample_pdf_bytes(
        [
            "Joint District Judge Court, Dhaka",
            "Case No: TS-777/2026",
            "Salma Begum vs Kabir Mia",
            "Land Mutation Deed and Khatian No: 8812 Dag No: 405",
            "Next Date: 2026-12-25",
        ]
    )
    up = (
        await client.post(
            "/api/v1/documents/upload",
            headers=hm,
            files={"file": ("mutation_deed.pdf", pdf, "application/pdf")},
            data={
                "case_id": cs["id"],
                "document_name": "Mutation Khatian Deed",
                "document_type": "Mutation",
                "category": "Land Documents",
                "tags": "জমি,mutation,khatian",
                "trigger_ai": "true",
            },
        )
    ).json()
    assert up["processing_status"] == "COMPLETED"
    assert up["review_status"] == "PENDING"
    assert up["lifecycle_status"] == "ACTIVE"

    # Assign Lawyer
    r_assign = await client.patch(
        f"/api/v1/cases/{cs['id']}",
        headers=hm,
        json={"assigned_lawyer_id": lawyer["user"]["id"]},
    )
    assert r_assign.status_code == 200

    # Schedule hearing + record outcome with next date
    h = (
        await client.post(
            "/api/v1/hearings",
            headers=hm,
            json={
                "case_id": cs["id"],
                "hearing_date": "2026-12-15",
                "court_room": "Room 302",
                "purpose": "Plaint Admission",
                "create_prep_task": True,
            },
        )
    ).json()
    out = (
        await client.post(
            f"/api/v1/hearings/{h['id']}/record-outcome",
            headers=hm,
            json={"outcome_notes": "Plaint admitted; notice issued.", "next_date": "2026-12-28"},
        )
    ).json()
    assert out["next_hearing_id"] is not None

    # Check Case Activity Timeline
    timeline = (await client.get(f"/api/v1/cases/{cs['id']}/timeline", headers=hl)).json()
    actions = {t["action"] for t in timeline}
    assert {"CASE_CREATED", "DOCUMENT_UPLOADED", "LAWYER_ASSIGNED", "COURT_DATE_UPDATED"}.issubset(actions)

    # Phase 3 BLDI: Bangla natural language search ("গত মাসে upload করা জমি সংক্রান্ত document দেখাও")
    nl = (
        await client.post(
            "/api/v1/ai/search",
            headers=hl,
            json={"query": "গত মাসে upload করা জমি সংক্রান্ত document দেখাও"},
        )
    ).json()
    assert nl["parsed_intent"]["inferred_category"] == "Land Documents"
    assert nl["total"] >= 1
    assert any(r["document_id"] == up["id"] for r in nl["results"])

    # Phase 3 BLDI: Structured summary with citations & disclaimer
    summary = (
        await client.post("/api/v1/ai/summarize", headers=hl, json={"document_id": up["id"], "locale": "bn"})
    ).json()
    assert len(summary["citations"]) >= 1
    assert "আইনি পরামর্শ নয়" in summary["disclaimer"]

    # Phase 3 BLDI: Workflow Assistant
    wf = (await client.get(f"/api/v1/ai/cases/{cs['id']}/workflow-assistant", headers=hl)).json()
    assert "case_completeness_score" in wf
    assert len(wf["alerts"]) >= 1

    # Phase 3 BLDI: Smart Document Generator requires Lawyer approval before DOCX export
    templates = (await client.get("/api/v1/ai/templates", headers=hl)).json()
    draft = (
        await client.post(
            "/api/v1/ai/drafts/generate",
            headers=hm,
            json={"case_id": cs["id"], "template_id": templates[0]["id"]},
        )
    ).json()
    assert draft["approval_status"] == "PENDING_LAWYER_APPROVAL"
    # Export blocked prior to Lawyer approval
    assert (await client.get(f"/api/v1/ai/drafts/{draft['id']}/export-docx", headers=hm)).status_code == 403
    # Lawyer approves -> DOCX export succeeds
    assert (await client.post(f"/api/v1/ai/drafts/{draft['id']}/approve", headers=hl)).status_code == 200
    exp = await client.get(f"/api/v1/ai/drafts/{draft['id']}/export-docx", headers=hl)
    assert exp.status_code == 200
    assert exp.headers["content-type"].startswith("application/vnd.openxmlformats-officedocument")

    # Role-specific dashboards + Phase 4 Billing & Pilot Telemetry
    assert (await client.get("/api/v1/dashboard/overview", headers=hm)).json()["dashboard_mode"] == "MUHURI"
    assert (await client.get("/api/v1/dashboard/overview", headers=hl)).json()["dashboard_mode"] == "LAWYER"
    assert len((await client.get("/api/v1/billing/plans", headers=ha)).json()) == 3
    up_sub = (
        await client.post(
            "/api/v1/billing/subscription/upgrade",
            headers=ha,
            json={"plan_code": "CHAMBER", "payment_provider": "bkash", "ai_addon_credits": 200},
        )
    ).json()
    assert up_sub["plan_code"] == "CHAMBER"
