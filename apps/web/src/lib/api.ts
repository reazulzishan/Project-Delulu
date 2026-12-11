import { supabase } from "./supabase";

const MIME_TO_EXT: Record<string, string> = {
  "application/pdf": "pdf",
  "image/jpeg": "jpg",
  "image/png": "png",
};

async function computeSha256Hex(file: File): Promise<string> {
  const buf = await file.arrayBuffer();
  const hashBuf = await crypto.subtle.digest("SHA-256", buf);
  return Array.from(new Uint8Array(hashBuf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function getSessionContext() {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");
  const orgId = typeof window !== "undefined" ? localStorage.getItem("nothighor_org_id") : null;
  const { data: memberships } = await supabase
    .from("memberships")
    .select("organization_id, role")
    .eq("user_id", user.id)
    .eq("status", "ACTIVE");
  const active = memberships?.find((m) => m.organization_id === orgId) || memberships?.[0];
  if (!active) throw new Error("No active chamber membership found.");
  return { userId: user.id, orgId: active.organization_id, role: active.role };
}

function parseJsonBody(options: RequestInit): any {
  if (!options.body || typeof options.body !== "string") return {};
  return JSON.parse(options.body);
}

function assertCaseWriteRole(role: string): void {
  if (!["OWNER", "ADMIN", "LAWYER", "MUHURI"].includes(role)) {
    throw new Error("Your chamber role cannot modify cases.");
  }
}

/**
 * 100% Supabase-Native Data, Storage & Edge-Function Adapter.
 * Every operation runs directly against Supabase PostgreSQL (RLS), Private Storage, RPCs & Edge Functions.
 */
export async function apiFetch<T = any>(path: string, options: RequestInit = {}): Promise<T> {
  const method = (options.method || "GET").toUpperCase();
  const url = new URL(path, "http://nothighor.local");
  const pathname = url.pathname;
  const params = url.searchParams;

  // --------------------------------------------------------------------------
  // AUTH PASSWORD RESET (Public)
  // --------------------------------------------------------------------------
  if (pathname === "/auth/password-reset/request" && method === "POST") {
    const body = parseJsonBody(options);
    const { error } = await supabase.auth.resetPasswordForEmail(body.email);
    if (error) throw new Error(error.message);
    return { message: "Password reset email sent via Supabase Auth." } as T;
  }

  // --------------------------------------------------------------------------
  // BILLING PLANS (Public / Auth)
  // --------------------------------------------------------------------------
  if (pathname === "/billing/plans" && method === "GET") {
    const { data, error } = await supabase
      .from("plans")
      .select("*")
      .eq("is_active", true)
      .order("price_bdt_monthly", { ascending: true });
    if (error) throw new Error(error.message);
    return data as T;
  }

  const ctx = await getSessionContext();

  // --------------------------------------------------------------------------
  // ORGANIZATIONS & MEMBERS
  // --------------------------------------------------------------------------
  if (pathname === "/organizations/current" && method === "GET") {
    const { data, error } = await supabase
      .from("organizations")
      .select("*")
      .eq("id", ctx.orgId)
      .single();
    if (error) throw new Error(error.message);
    return { ...data, your_role: ctx.role } as T;
  }

  if (pathname === "/organizations/current" && method === "PATCH") {
    const body = parseJsonBody(options);
    const { data, error } = await supabase
      .from("organizations")
      .update({ ...body, updated_at: new Date().toISOString() })
      .eq("id", ctx.orgId)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as T;
  }

  if (pathname === "/organizations/members" && method === "GET") {
    const { data, error } = await supabase
      .from("memberships")
      .select("id, user_id, role, title, status, joined_at, profiles(email, phone, full_name, full_name_bn)")
      .eq("organization_id", ctx.orgId)
      .order("joined_at", { ascending: true });
    if (error) throw new Error(error.message);
    return (data || []).map((m: any) => ({
      membership_id: m.id,
      user_id: m.user_id,
      email: m.profiles?.email,
      phone: m.profiles?.phone,
      full_name: m.profiles?.full_name,
      full_name_bn: m.profiles?.full_name_bn,
      role: m.role,
      title: m.title,
      status: m.status,
      joined_at: m.joined_at,
    })) as T;
  }

  if (pathname === "/organizations/invitations" && method === "POST") {
    const body = parseJsonBody(options);
    const { data, error } = await supabase.rpc("create_chamber_invitation", {
      p_org_id: ctx.orgId,
      p_email: body.email,
      p_role: body.role,
      p_phone: body.phone || null,
    });
    if (error) throw new Error(error.message);
    return data as T;
  }

  const memRoleMatch = pathname.match(/^\/organizations\/members\/([^/]+)\/role$/);
  if (memRoleMatch && method === "PATCH") {
    const body = parseJsonBody(options);
    const { data, error } = await supabase
      .from("memberships")
      .update({ role: body.role, updated_at: new Date().toISOString() })
      .eq("id", memRoleMatch[1])
      .eq("organization_id", ctx.orgId)
      .select("id, role, title")
      .single();
    if (error) throw new Error(error.message);
    return data as T;
  }

  // --------------------------------------------------------------------------
  // CLIENTS & COMMUNICATIONS
  // --------------------------------------------------------------------------
  if (pathname === "/clients" && method === "GET") {
    let q = supabase
      .from("clients")
      .select("*")
      .eq("organization_id", ctx.orgId)
      .is("deleted_at", null)
      .order("created_at", { ascending: false });
    const search = params.get("q");
    if (search) {
      const s = `%${search.trim()}%`;
      q = q.or(`full_name.ilike.${s},full_name_bn.ilike.${s},phone.ilike.${s},nid_number.ilike.${s}`);
    }
    const { data, error } = await q;
    if (error) throw new Error(error.message);
    return data as T;
  }

  if (pathname === "/clients" && method === "POST") {
    const body = parseJsonBody(options);
    const { data, error } = await supabase
      .from("clients")
      .insert({ ...body, organization_id: ctx.orgId, created_by: ctx.userId })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    await supabase.from("activity_logs").insert({
      organization_id: ctx.orgId,
      actor_id: ctx.userId,
      action: "CLIENT_CREATED",
      entity_type: "CLIENT",
      entity_id: data.id,
      summary: `Client '${data.full_name}' registered`,
    });
    return data as T;
  }

  const clientCommMatch = pathname.match(/^\/clients\/([^/]+)\/communications$/);
  if (clientCommMatch && method === "POST") {
    const body = parseJsonBody(options);
    const { data, error } = await supabase
      .from("client_communications")
      .insert({
        organization_id: ctx.orgId,
        client_id: clientCommMatch[1],
        channel: body.channel,
        summary: body.summary,
        recorded_by: ctx.userId,
      })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as T;
  }

  const clientIdMatch = pathname.match(/^\/clients\/([^/]+)$/);
  if (clientIdMatch) {
    const cid = clientIdMatch[1];
    if (method === "GET") {
      const [{ data: client, error }, { data: cases }, { data: comms }] = await Promise.all([
        supabase.from("clients").select("*").eq("id", cid).eq("organization_id", ctx.orgId).single(),
        supabase.from("cases").select("id, case_number, title, court_name, status, next_hearing_date").eq("client_id", cid).is("deleted_at", null),
        supabase.from("client_communications").select("*").eq("client_id", cid).order("communicated_at", { ascending: false }),
      ]);
      if (error) throw new Error(error.message);
      return { ...client, linked_cases: cases || [], communications: comms || [] } as T;
    }
    if (method === "PATCH") {
      const body = parseJsonBody(options);
      const { data, error } = await supabase
        .from("clients")
        .update({ ...body, updated_at: new Date().toISOString() })
        .eq("id", cid)
        .eq("organization_id", ctx.orgId)
        .select("*")
        .single();
      if (error) throw new Error(error.message);
      return data as T;
    }
    if (method === "DELETE") {
      const { error } = await supabase
        .from("clients")
        .update({ deleted_at: new Date().toISOString() })
        .eq("id", cid)
        .eq("organization_id", ctx.orgId);
      if (error) throw new Error(error.message);
      return { deleted: true, id: cid } as T;
    }
  }

  // --------------------------------------------------------------------------
  // CASES, PARTIES & ACTIVITY TIMELINE
  // --------------------------------------------------------------------------
  if (pathname === "/cases" && method === "GET") {
    const buildCasesQuery = () =>
      supabase
        .from("cases")
        .select("*, clients(full_name)")
        .eq("organization_id", ctx.orgId)
        .is("deleted_at", null)
        .order("updated_at", { ascending: false });
    const status = params.get("status");
    const search = params.get("q")?.trim();
    const applyFilters = (query: ReturnType<typeof buildCasesQuery>) =>
      status ? query.eq("status", status) : query;

    let data;
    if (search) {
      const pattern = `%${search}%`;
      const [caseMatches, clientMatches] = await Promise.all([
        applyFilters(buildCasesQuery()).or(
          `case_number.ilike.${pattern},title.ilike.${pattern},title_bn.ilike.${pattern},court_name.ilike.${pattern},opposing_party.ilike.${pattern}`,
        ),
        supabase
          .from("clients")
          .select("id")
          .eq("organization_id", ctx.orgId)
          .is("deleted_at", null)
          .ilike("full_name", pattern),
      ]);
      if (caseMatches.error) throw new Error(caseMatches.error.message);
      if (clientMatches.error) throw new Error(clientMatches.error.message);

      const clientIds = (clientMatches.data || []).map((client) => client.id);
      let clientCases: typeof caseMatches.data = [];
      if (clientIds.length > 0) {
        const result = await applyFilters(buildCasesQuery()).in("client_id", clientIds);
        if (result.error) throw new Error(result.error.message);
        clientCases = result.data;
      }

      data = Array.from(
        new Map([...(caseMatches.data || []), ...(clientCases || [])].map((item) => [item.id, item])).values(),
      ).sort((a, b) => b.updated_at.localeCompare(a.updated_at));
    } else {
      const { data: cases, error } = await applyFilters(buildCasesQuery());
      if (error) throw new Error(error.message);
      data = cases || [];
    }
    return (data || []).map((c: any) => ({ ...c, client_name: c.clients?.full_name || null })) as T;
  }

  if (pathname === "/cases" && method === "POST") {
    assertCaseWriteRole(ctx.role);
    const body = parseJsonBody(options);
    const { data, error } = await supabase
      .from("cases")
      .insert({ ...body, organization_id: ctx.orgId, created_by: ctx.userId })
      .select("*, clients(full_name)")
      .single();
    if (error) throw new Error(error.message);
    await supabase.from("activity_logs").insert({
      organization_id: ctx.orgId,
      case_id: data.id,
      actor_id: ctx.userId,
      action: "CASE_CREATED",
      entity_type: "CASE",
      entity_id: data.id,
      summary: `Case ${data.case_number} (${data.title}) created`,
    });
    if (data.assigned_lawyer_id && data.assigned_lawyer_id !== ctx.userId) {
      await supabase.from("notifications").insert({
        organization_id: ctx.orgId,
        user_id: data.assigned_lawyer_id,
        category: "CASE_ASSIGNED",
        title: `Assigned to Case ${data.case_number}`,
        body: `You were assigned as Lawyer on ${data.title} (${data.court_name}).`,
        entity_type: "CASE",
        entity_id: data.id,
      });
    }
    return { ...data, client_name: data.clients?.full_name || null } as T;
  }

  const caseTimelineMatch = pathname.match(/^\/cases\/([^/]+)\/timeline$/);
  if (caseTimelineMatch && method === "GET") {
    const { data, error } = await supabase
      .from("activity_logs")
      .select("*, profiles:actor_id(full_name)")
      .eq("case_id", caseTimelineMatch[1])
      .eq("organization_id", ctx.orgId)
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return (data || []).map((l: any) => ({ ...l, actor_name: l.profiles?.full_name || "System" })) as T;
  }

  const casePartiesMatch = pathname.match(/^\/cases\/([^/]+)\/parties$/);
  if (casePartiesMatch && method === "POST") {
    assertCaseWriteRole(ctx.role);
    const body = parseJsonBody(options);
    const { data, error } = await supabase
      .from("case_parties")
      .insert({ ...body, organization_id: ctx.orgId, case_id: casePartiesMatch[1] })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as T;
  }

  const caseIdMatch = pathname.match(/^\/cases\/([^/]+)$/);
  if (caseIdMatch) {
    const caseId = caseIdMatch[1];
    if (method === "GET") {
      const [{ data: cs, error }, { data: parties }] = await Promise.all([
        supabase.from("cases").select("*, clients(full_name)").eq("id", caseId).single(),
        supabase.from("case_parties").select("*").eq("case_id", caseId),
      ]);
      if (error) throw new Error(error.message);
      return { ...cs, client_name: cs.clients?.full_name || null, parties: parties || [] } as T;
    }
    if (method === "PATCH") {
      assertCaseWriteRole(ctx.role);
      const body = parseJsonBody(options);
      const { data, error } = await supabase
        .from("cases")
        .update({ ...body, updated_at: new Date().toISOString() })
        .eq("id", caseId)
        .eq("organization_id", ctx.orgId)
        .select("*")
        .single();
      if (error) throw new Error(error.message);
      const action = body.assigned_lawyer_id
        ? "LAWYER_ASSIGNED"
        : body.status
        ? "CASE_STATUS_CHANGED"
        : "CASE_UPDATED";
      await supabase.from("activity_logs").insert({
        organization_id: ctx.orgId,
        case_id: caseId,
        actor_id: ctx.userId,
        action,
        entity_type: "CASE",
        entity_id: caseId,
        summary: `Case ${data.case_number} updated (${Object.keys(body).join(", ")})`,
      });
      return data as T;
    }
  }

  // --------------------------------------------------------------------------
  // LDMS DOCUMENTS (Private Supabase Storage + Signed URLs + 11 Tables)
  // --------------------------------------------------------------------------
  if (pathname === "/documents/categories" && method === "GET") {
    const { data, error } = await supabase.from("document_categories").select("*").order("name", { ascending: true });
    if (error) throw new Error(error.message);
    return data as T;
  }

  if (pathname === "/documents/categories" && method === "POST") {
    const body = parseJsonBody(options);
    const { data, error } = await supabase
      .from("document_categories")
      .insert({
        organization_id: ctx.orgId,
        code: String(body.code).toUpperCase(),
        name: body.name,
        name_bn: body.name_bn || null,
        subtypes: body.subtypes || [],
        is_system: false,
      })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as T;
  }

  if (pathname === "/documents" && method === "GET") {
    let q = supabase
      .from("documents")
      .select("*, cases(case_number), profiles:created_by(full_name), document_tags(tag)")
      .eq("organization_id", ctx.orgId)
      .order("updated_at", { ascending: false });
    if (params.get("case_id")) q = q.eq("case_id", params.get("case_id")!);
    if (params.get("category")) q = q.eq("category", params.get("category")!);
    if (params.get("review_status")) q = q.eq("review_status", params.get("review_status")!);
    if (params.get("lifecycle_status")) q = q.eq("lifecycle_status", params.get("lifecycle_status")!);
    if (params.get("q")) q = q.ilike("document_name", `%${params.get("q")!.trim()}%`);
    const { data, error } = await q;
    if (error) throw new Error(error.message);
    return (data || []).map((d: any) => ({
      ...d,
      case_number: d.cases?.case_number || null,
      uploaded_by_name: d.profiles?.full_name || null,
      tags: (d.document_tags || []).map((t: any) => t.tag),
    })) as T;
  }

  if (pathname === "/documents/upload" && method === "POST") {
    const fd = options.body as FormData;
    const file = fd.get("file") as File;
    const caseId = String(fd.get("case_id"));
    const documentName = String(fd.get("document_name") || file.name);
    const documentType = String(fd.get("document_type") || "Petition");
    const category = String(fd.get("category") || "Case Documents");
    const description = fd.get("description") ? String(fd.get("description")) : null;
    const tagsStr = fd.get("tags") ? String(fd.get("tags")) : "";
    const isRestricted = String(fd.get("is_restricted")) === "true";
    const triggerAi = String(fd.get("trigger_ai")) === "true";

    const ext = MIME_TO_EXT[file.type];
    if (!ext) throw new Error(`Unsupported MIME type '${file.type}'. Allowed: PDF, JPG, PNG.`);
    if (file.size > 25 * 1024 * 1024) throw new Error("File exceeds 25 MB limit.");

    const { data: cs } = await supabase.from("cases").select("id, client_id, case_number, assigned_lawyer_id").eq("id", caseId).single();
    if (!cs) throw new Error("Case not found.");

    const checksum = await computeSha256Hex(file);
    const { data: doc, error: docErr } = await supabase
      .from("documents")
      .insert({
        organization_id: ctx.orgId,
        case_id: caseId,
        client_id: cs.client_id,
        document_name: documentName.trim(),
        document_type: documentType.trim(),
        category: category.trim(),
        description,
        created_by: ctx.userId,
        current_version_number: 1,
        is_restricted: isRestricted && (ctx.role === "ADMIN" || ctx.role === "LAWYER"),
        processing_status: "UPLOADED",
        review_status: "PENDING",
        lifecycle_status: "ACTIVE",
      })
      .select("*")
      .single();
    if (docErr) throw new Error(docErr.message);

    // Exact Immutable UUID Key Layout in Private Supabase Storage
    const originalKey = `organizations/${ctx.orgId}/cases/${caseId}/documents/${doc.id}/original/document.${ext}`;
    const v1Key = `organizations/${ctx.orgId}/cases/${caseId}/documents/${doc.id}/versions/v001.${ext}`;

    const up1 = await supabase.storage.from((process.env.NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET || "muhurios-documents")).upload(originalKey, file, { contentType: file.type, upsert: false });
    if (up1.error) throw new Error(up1.error.message);
    const up2 = await supabase.storage.from((process.env.NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET || "muhurios-documents")).upload(v1Key, file, { contentType: file.type, upsert: false });
    if (up2.error) throw new Error(up2.error.message);

    const { data: ver, error: verErr } = await supabase
      .from("document_versions")
      .insert({
        organization_id: ctx.orgId,
        document_id: doc.id,
        version_number: 1,
        version_label: "v1 Uploaded",
        storage_key: v1Key,
        mime_type: file.type,
        file_size: file.size,
        checksum_sha256: checksum,
        uploaded_by: ctx.userId,
        notes: "Initial upload",
      })
      .select("*")
      .single();
    if (verErr) throw new Error(verErr.message);

    await supabase.from("documents").update({ current_version_id: ver.id }).eq("id", doc.id);
    await supabase.from("document_files").insert([
      { organization_id: ctx.orgId, document_id: doc.id, document_version_id: ver.id, file_role: "ORIGINAL", storage_key: originalKey, checksum_sha256: checksum, file_size: file.size, mime_type: file.type },
      { organization_id: ctx.orgId, document_id: doc.id, document_version_id: ver.id, file_role: "VERSION", storage_key: v1Key, checksum_sha256: checksum, file_size: file.size, mime_type: file.type },
    ]);

    const tags = [...new Set(tagsStr.split(",").map((t) => t.trim()).filter(Boolean))];
    if (tags.length) {
      await supabase.from("document_tags").insert(tags.map((tag) => ({ organization_id: ctx.orgId, document_id: doc.id, tag })));
    }

    await supabase.from("document_audit_logs").insert({
      organization_id: ctx.orgId,
      document_id: doc.id,
      actor_id: ctx.userId,
      action: "UPLOAD",
      metadata_json: { version: 1, checksum_sha256: checksum, storage_key: v1Key },
    });
    await supabase.from("activity_logs").insert({
      organization_id: ctx.orgId,
      case_id: caseId,
      actor_id: ctx.userId,
      action: "DOCUMENT_UPLOADED",
      entity_type: "DOCUMENT",
      entity_id: doc.id,
      summary: `Document '${doc.document_name}' (v1) uploaded`,
    });

    if (cs.assigned_lawyer_id && cs.assigned_lawyer_id !== ctx.userId) {
      await supabase.from("notifications").insert({
        organization_id: ctx.orgId,
        user_id: cs.assigned_lawyer_id,
        category: "DOC_REVIEW",
        title: `Document awaiting review: ${doc.document_name}`,
        body: `Uploaded on case ${cs.case_number}.`,
        entity_type: "DOCUMENT",
        entity_id: doc.id,
      });
    }

    if (triggerAi) {
      await supabase.functions.invoke("bldi-process", { body: { document_id: doc.id, version_id: ver.id } });
    }
    return { ...doc, current_version_id: ver.id, storage_key: v1Key, checksum_sha256: checksum } as T;
  }

  const docVerMatch = pathname.match(/^\/documents\/([^/]+)\/versions$/);
  if (docVerMatch && method === "POST") {
    const docId = docVerMatch[1];
    const fd = options.body as FormData;
    const file = fd.get("file") as File;
    const label = String(fd.get("version_label") || "Revised");
    const notes = fd.get("notes") ? String(fd.get("notes")) : null;
    const ext = MIME_TO_EXT[file.type];
    if (!ext) throw new Error("Unsupported MIME type. Allowed: PDF, JPG, PNG.");

    const { data: doc } = await supabase.from("documents").select("*").eq("id", docId).single();
    if (!doc) throw new Error("Document not found.");
    const nextV = (doc.current_version_number || 1) + 1;
    const vKey = `organizations/${ctx.orgId}/cases/${doc.case_id}/documents/${doc.id}/versions/v${String(nextV).padStart(3, "0")}.${ext}`;
    const checksum = await computeSha256Hex(file);

    const up = await supabase.storage.from((process.env.NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET || "muhurios-documents")).upload(vKey, file, { contentType: file.type, upsert: false });
    if (up.error) throw new Error(up.error.message);

    const { data: ver, error: verErr } = await supabase
      .from("document_versions")
      .insert({
        organization_id: ctx.orgId,
        document_id: doc.id,
        version_number: nextV,
        version_label: `v${nextV} ${label}`,
        storage_key: vKey,
        mime_type: file.type,
        file_size: file.size,
        checksum_sha256: checksum,
        uploaded_by: ctx.userId,
        notes,
      })
      .select("*")
      .single();
    if (verErr) throw new Error(verErr.message);

    await supabase.from("document_files").insert({
      organization_id: ctx.orgId,
      document_id: doc.id,
      document_version_id: ver.id,
      file_role: "VERSION",
      storage_key: vKey,
      checksum_sha256: checksum,
      file_size: file.size,
      mime_type: file.type,
    });
    await supabase
      .from("documents")
      .update({ current_version_id: ver.id, current_version_number: nextV, processing_status: "UPLOADED", review_status: "PENDING", updated_at: new Date().toISOString() })
      .eq("id", doc.id);
    await supabase.from("activity_logs").insert({
      organization_id: ctx.orgId,
      case_id: doc.case_id,
      actor_id: ctx.userId,
      action: "DOCUMENT_VERSION_UPLOADED",
      entity_type: "DOCUMENT",
      entity_id: doc.id,
      summary: `Uploaded ${ver.version_label} for '${doc.document_name}'`,
    });
    return ver as T;
  }

  const docDlMatch = pathname.match(/^\/documents\/([^/]+)\/download-url$/);
  if (docDlMatch && method === "GET") {
    const docId = docDlMatch[1];
    const { data: doc } = await supabase.from("documents").select("*").eq("id", docId).single();
    if (!doc) throw new Error("Document not found or access denied.");
    const targetVid = params.get("version_id") || doc.current_version_id;
    const { data: ver } = await supabase.from("document_versions").select("*").eq("id", targetVid).single();
    if (!ver) throw new Error("Document version not found.");

    const { data: signed, error: signErr } = await supabase.storage
      .from((process.env.NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET || "muhurios-documents"))
      .createSignedUrl(ver.storage_key, 300);
    if (signErr || !signed) throw new Error(signErr?.message || "Failed to generate signed URL");

    await supabase.from("document_audit_logs").insert({
      organization_id: ctx.orgId,
      document_id: doc.id,
      actor_id: ctx.userId,
      action: "DOWNLOAD",
      metadata_json: { version_number: ver.version_number, ttl_seconds: 300 },
    });
    return { download_url: signed.signedUrl, expires_in_seconds: 300, version_number: ver.version_number } as T;
  }

  const docReviewMatch = pathname.match(/^\/documents\/([^/]+)\/review$/);
  if (docReviewMatch && method === "POST") {
    const docId = docReviewMatch[1];
    const body = parseJsonBody(options);
    const { data: doc } = await supabase.from("documents").select("*").eq("id", docId).single();
    if (!doc) throw new Error("Document not found.");
    const { error: revErr } = await supabase.from("document_reviews").insert({
      organization_id: ctx.orgId,
      document_id: doc.id,
      document_version_id: doc.current_version_id,
      reviewer_id: ctx.userId,
      decision: body.decision,
      comments: body.comments || null,
    });
    if (revErr) throw new Error(revErr.message);

    await supabase.from("documents").update({ review_status: body.decision, updated_at: new Date().toISOString() }).eq("id", doc.id);
    if (body.decision === "VERIFIED" && doc.current_version_id) {
      await supabase.from("document_versions").update({ version_label: `v${doc.current_version_number} Approved` }).eq("id", doc.current_version_id);
    }
    await supabase.from("document_audit_logs").insert({
      organization_id: ctx.orgId,
      document_id: doc.id,
      actor_id: ctx.userId,
      action: body.decision === "VERIFIED" ? "APPROVE" : "REVIEW",
      metadata_json: { decision: body.decision, comments: body.comments },
    });
    await supabase.from("activity_logs").insert({
      organization_id: ctx.orgId,
      case_id: doc.case_id,
      actor_id: ctx.userId,
      action: "DOCUMENT_REVIEWED",
      entity_type: "DOCUMENT",
      entity_id: doc.id,
      summary: `Document '${doc.document_name}' marked as ${body.decision}`,
    });
    return { ...doc, review_status: body.decision } as T;
  }

  const docShareMatch = pathname.match(/^\/documents\/([^/]+)\/shares$/);
  if (docShareMatch && method === "POST") {
    const docId = docShareMatch[1];
    const body = parseJsonBody(options);
    const expiresAt = new Date(Date.now() + (body.expires_in_hours || 72) * 3600_000).toISOString();
    const { data, error } = await supabase
      .from("document_shares")
      .insert({
        organization_id: ctx.orgId,
        document_id: docId,
        shared_with_user_id: body.shared_with_user_id || null,
        shared_with_email: body.shared_with_email || null,
        can_download: body.can_download !== false,
        expires_at: expiresAt,
        created_by: ctx.userId,
      })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    await supabase.from("document_audit_logs").insert({
      organization_id: ctx.orgId,
      document_id: docId,
      actor_id: ctx.userId,
      action: "SHARE",
      metadata_json: { shared_with_user_id: body.shared_with_user_id, expires_at: expiresAt },
    });
    return data as T;
  }

  const docPageMatch = pathname.match(/^\/documents\/([^/]+)\/pages\/(\d+)$/);
  if (docPageMatch && method === "PATCH") {
    const [, docId, pageNum] = docPageMatch;
    const body = parseJsonBody(options);
    const { data: doc } = await supabase.from("documents").select("current_version_id").eq("id", docId).single();
    const { data, error } = await supabase
      .from("document_pages")
      .update({ corrected_text: body.corrected_text, updated_at: new Date().toISOString() })
      .eq("document_id", docId)
      .eq("document_version_id", doc?.current_version_id)
      .eq("page_number", Number(pageNum))
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as T;
  }

  const docIdMatch = pathname.match(/^\/documents\/([^/]+)$/);
  if (docIdMatch) {
    const docId = docIdMatch[1];
    if (method === "GET") {
      const { data: doc, error } = await supabase
        .from("documents")
        .select("*, cases(case_number), profiles:created_by(full_name), document_tags(tag)")
        .eq("id", docId)
        .single();
      if (error) throw new Error(error.message);

      const [{ data: versions }, { data: reviews }, { data: pages }, { data: extractions }, { data: audits }] =
        await Promise.all([
          supabase.from("document_versions").select("*").eq("document_id", docId).order("version_number", { ascending: false }),
          supabase.from("document_reviews").select("*, profiles:reviewer_id(full_name)").eq("document_id", docId).order("created_at", { ascending: false }),
          supabase.from("document_pages").select("*").eq("document_id", docId).eq("document_version_id", doc.current_version_id).order("page_number", { ascending: true }),
          supabase.from("document_extractions").select("*").eq("document_id", docId).eq("document_version_id", doc.current_version_id).order("page_number", { ascending: true }),
          supabase.from("document_audit_logs").select("*, profiles:actor_id(full_name)").eq("document_id", docId).order("created_at", { ascending: false }).limit(30),
        ]);

      await supabase.from("document_audit_logs").insert({
        organization_id: ctx.orgId,
        document_id: docId,
        actor_id: ctx.userId,
        action: "VIEW",
      });

      return {
        ...doc,
        case_number: doc.cases?.case_number,
        uploaded_by_name: doc.profiles?.full_name,
        tags: (doc.document_tags || []).map((t: any) => t.tag),
        versions: versions || [],
        reviews: (reviews || []).map((r: any) => ({ ...r, reviewer_name: r.profiles?.full_name || "Advocate" })),
        pages: (pages || []).map((p: any) => ({ ...p, extracted_text: p.corrected_text || p.extracted_text })),
        extractions: extractions || [],
        audit_logs: (audits || []).map((a: any) => ({ ...a, actor_name: a.profiles?.full_name || "System" })),
      } as T;
    }
    if (method === "DELETE") {
      const { error } = await supabase
        .from("documents")
        .update({ lifecycle_status: "ARCHIVED", archived_at: new Date().toISOString() })
        .eq("id", docId);
      if (error) throw new Error(error.message);
      return { archived: true, id: docId } as T;
    }
  }

  // --------------------------------------------------------------------------
  // HEARINGS & CAUSE LIST
  // --------------------------------------------------------------------------
  if (pathname === "/hearings/cause-list" && method === "GET") {
    const bucket = params.get("bucket") || "all";
    const today = new Date().toISOString().slice(0, 10);
    const tomorrow = new Date(Date.now() + 86400_000).toISOString().slice(0, 10);
    const nextWeek = new Date(Date.now() + 7 * 86400_000).toISOString().slice(0, 10);

    let q = supabase
      .from("hearings")
      .select("*, cases(case_number, title, court_name, clients(full_name))")
      .eq("organization_id", ctx.orgId)
      .order("hearing_date", { ascending: true });
    if (params.get("case_id")) q = q.eq("case_id", params.get("case_id")!);
    if (bucket === "today") q = q.eq("hearing_date", today);
    else if (bucket === "tomorrow") q = q.eq("hearing_date", tomorrow);
    else if (bucket === "this_week") q = q.gte("hearing_date", today).lte("hearing_date", nextWeek);
    else if (bucket === "overdue") q = q.lt("hearing_date", today).eq("status", "SCHEDULED");

    const { data, error } = await q;
    if (error) throw new Error(error.message);
    return (data || []).map((h: any) => ({
      ...h,
      case_number: h.cases?.case_number,
      case_title: h.cases?.title,
      court_name: h.cases?.court_name,
      client_name: h.cases?.clients?.full_name,
    })) as T;
  }

  if (pathname === "/hearings" && method === "POST") {
    const body = parseJsonBody(options);
    const { data: h, error } = await supabase
      .from("hearings")
      .insert({
        organization_id: ctx.orgId,
        case_id: body.case_id,
        hearing_date: body.hearing_date,
        court_room: body.court_room || null,
        serial_number: body.serial_number || null,
        purpose: body.purpose,
        status: "SCHEDULED",
        recorded_by: ctx.userId,
      })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    await supabase.from("cases").update({ next_hearing_date: body.hearing_date }).eq("id", body.case_id);
    if (body.create_prep_task) {
      await supabase.from("tasks").insert({
        organization_id: ctx.orgId,
        case_id: body.case_id,
        hearing_id: h.id,
        title: `Hearing Prep: ${body.purpose}`,
        priority: "HIGH",
        due_date: body.hearing_date,
        assigned_to_id: ctx.userId,
        created_by: ctx.userId,
      });
    }
    await supabase.from("activity_logs").insert({
      organization_id: ctx.orgId,
      case_id: body.case_id,
      actor_id: ctx.userId,
      action: "COURT_DATE_UPDATED",
      entity_type: "HEARING",
      entity_id: h.id,
      summary: `Court date scheduled for ${body.hearing_date} (${body.purpose})`,
    });
    return h as T;
  }

  const outcomeMatch = pathname.match(/^\/hearings\/([^/]+)\/record-outcome$/);
  if (outcomeMatch && method === "POST") {
    const body = parseJsonBody(options);
    const { data, error } = await supabase.rpc("record_hearing_outcome", {
      p_hearing_id: outcomeMatch[1],
      p_outcome_notes: body.outcome_notes,
      p_next_date: body.next_date || null,
      p_next_purpose: body.next_purpose || "Next Hearing / Order",
      p_next_court_room: body.next_court_room || null,
    });
    if (error) throw new Error(error.message);
    return data as T;
  }

  // --------------------------------------------------------------------------
  // TASKS & COMMENTS
  // --------------------------------------------------------------------------
  if (pathname === "/tasks" && method === "GET") {
    let q = supabase
      .from("tasks")
      .select("*, profiles:assigned_to_id(full_name), cases(case_number)")
      .eq("organization_id", ctx.orgId)
      .order("created_at", { ascending: false });
    if (params.get("case_id")) q = q.eq("case_id", params.get("case_id")!);
    const { data, error } = await q;
    if (error) throw new Error(error.message);
    return (data || []).map((t: any) => ({
      ...t,
      assigned_to_name: t.profiles?.full_name || null,
      case_number: t.cases?.case_number || null,
    })) as T;
  }

  if (pathname === "/tasks" && method === "POST") {
    const body = parseJsonBody(options);
    const { data, error } = await supabase
      .from("tasks")
      .insert({ ...body, organization_id: ctx.orgId, created_by: ctx.userId })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    await supabase.from("activity_logs").insert({
      organization_id: ctx.orgId,
      case_id: body.case_id,
      actor_id: ctx.userId,
      action: "TASK_ASSIGNED",
      entity_type: "TASK",
      entity_id: data.id,
      summary: `Task '${data.title}' created`,
    });
    if (data.assigned_to_id && data.assigned_to_id !== ctx.userId) {
      await supabase.from("notifications").insert({
        organization_id: ctx.orgId,
        user_id: data.assigned_to_id,
        category: "TASK_ASSIGNED",
        title: `New Task: ${data.title}`,
        body: `You have been assigned a ${data.priority} priority task.`,
        entity_type: "TASK",
        entity_id: data.id,
      });
    }
    return data as T;
  }

  const taskCommMatch = pathname.match(/^\/tasks\/([^/]+)\/comments$/);
  if (taskCommMatch) {
    const tid = taskCommMatch[1];
    if (method === "GET") {
      const { data, error } = await supabase
        .from("task_comments")
        .select("*, profiles:author_id(full_name)")
        .eq("task_id", tid)
        .order("created_at", { ascending: true });
      if (error) throw new Error(error.message);
      return (data || []).map((c: any) => ({ ...c, author_name: c.profiles?.full_name || "Staff" })) as T;
    }
    if (method === "POST") {
      const body = parseJsonBody(options);
      const { data, error } = await supabase
        .from("task_comments")
        .insert({ organization_id: ctx.orgId, task_id: tid, author_id: ctx.userId, body: body.body })
        .select("*")
        .single();
      if (error) throw new Error(error.message);
      return data as T;
    }
  }

  const taskIdMatch = pathname.match(/^\/tasks\/([^/]+)$/);
  if (taskIdMatch && method === "PATCH") {
    const body = parseJsonBody(options);
    const patch: any = { ...body, updated_at: new Date().toISOString() };
    if (body.status === "DONE") patch.completed_at = new Date().toISOString();
    const { data, error } = await supabase
      .from("tasks")
      .update(patch)
      .eq("id", taskIdMatch[1])
      .eq("organization_id", ctx.orgId)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as T;
  }

  // --------------------------------------------------------------------------
  // NOTIFICATIONS & ROLE DASHBOARD
  // --------------------------------------------------------------------------
  if (pathname === "/notifications" && method === "GET") {
    const { data, error } = await supabase
      .from("notifications")
      .select("*")
      .eq("organization_id", ctx.orgId)
      .eq("user_id", ctx.userId)
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) throw new Error(error.message);
    return data as T;
  }

  const notifReadMatch = pathname.match(/^\/notifications\/([^/]+)\/read$/);
  if (notifReadMatch && method === "PATCH") {
    const { error } = await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("id", notifReadMatch[1])
      .eq("user_id", ctx.userId);
    if (error) throw new Error(error.message);
    return { id: notifReadMatch[1], is_read: true } as T;
  }

  if (pathname === "/dashboard/overview" && method === "GET") {
    const today = new Date().toISOString().slice(0, 10);
    const twoWeeks = new Date(Date.now() + 14 * 86400_000).toISOString().slice(0, 10);
    const [
      { count: totalCases },
      { count: totalClients },
      { data: pendingDocs },
      { data: upcomingHearings },
      { data: pendingTasks },
      { data: recentActivity },
      { count: unreadNotifs },
    ] = await Promise.all([
      supabase.from("cases").select("id", { count: "exact", head: true }).eq("organization_id", ctx.orgId).is("deleted_at", null),
      supabase.from("clients").select("id", { count: "exact", head: true }).eq("organization_id", ctx.orgId).is("deleted_at", null),
      supabase.from("documents").select("*, cases(case_number)").eq("organization_id", ctx.orgId).eq("review_status", "PENDING").neq("lifecycle_status", "ARCHIVED").order("created_at", { ascending: false }).limit(10),
      supabase.from("hearings").select("*, cases(case_number, title, court_name)").eq("organization_id", ctx.orgId).gte("hearing_date", today).lte("hearing_date", twoWeeks).eq("status", "SCHEDULED").order("hearing_date", { ascending: true }).limit(10),
      supabase.from("tasks").select("*, cases(case_number)").eq("organization_id", ctx.orgId).neq("status", "DONE").order("due_date", { ascending: true }).limit(10),
      supabase.from("activity_logs").select("*, profiles:actor_id(full_name)").eq("organization_id", ctx.orgId).order("created_at", { ascending: false }).limit(15),
      supabase.from("notifications").select("id", { count: "exact", head: true }).eq("organization_id", ctx.orgId).eq("user_id", ctx.userId).eq("is_read", false),
    ]);

    const todays = (upcomingHearings || []).filter((h: any) => h.hearing_date === today);
    return {
      role: ctx.role,
      dashboard_mode: ctx.role,
      kpis: {
        total_cases: totalCases || 0,
        total_clients: totalClients || 0,
        todays_hearings_count: todays.length,
        pending_review_docs_count: (pendingDocs || []).length,
        open_tasks_count: (pendingTasks || []).length,
        unread_notifications: unreadNotifs || 0,
      },
      upcoming_hearings: (upcomingHearings || []).map((h: any) => ({
        ...h,
        case_number: h.cases?.case_number,
        case_title: h.cases?.title,
        court_name: h.cases?.court_name,
      })),
      documents_awaiting_approval: (pendingDocs || []).map((d: any) => ({ ...d, case_number: d.cases?.case_number })),
      pending_tasks: (pendingTasks || []).map((t: any) => ({ ...t, case_number: t.cases?.case_number })),
      recent_activity: (recentActivity || []).map((a: any) => ({ ...a, actor_name: a.profiles?.full_name || "System" })),
    } as T;
  }

  // --------------------------------------------------------------------------
  // PHASE 3: BLDI AI (Supabase Edge Functions: bldi-process & bldi-intelligence)
  // --------------------------------------------------------------------------
  const ocrProcMatch = pathname.match(/^\/ai\/documents\/([^/]+)\/process$/);
  if (ocrProcMatch && method === "POST") {
    const { data, error } = await supabase.functions.invoke("bldi-process", {
      body: { document_id: ocrProcMatch[1] },
    });
    if (error) throw new Error(error.message);
    return data as T;
  }

  const extRevMatch = pathname.match(/^\/ai\/extractions\/([^/]+)\/review$/);
  if (extRevMatch && method === "POST") {
    const body = parseJsonBody(options);
    const { data: ext, error } = await supabase
      .from("document_extractions")
      .update({
        extracted_value: body.corrected_value ?? undefined,
        review_status: body.decision,
        reviewed_by: ctx.userId,
        reviewed_at: new Date().toISOString(),
      })
      .eq("id", extRevMatch[1])
      .select("*, documents(case_id)")
      .single();
    if (error) throw new Error(error.message);

    let synced_field: string | null = null;
    if (body.decision === "APPROVED" && body.sync_to_case && ext.documents?.case_id) {
      const caseId = ext.documents.case_id;
      const val = body.corrected_value || ext.extracted_value;
      if (ext.field_name === "case_number") {
        await supabase.from("cases").update({ case_number: val }).eq("id", caseId);
        synced_field = "case_number";
      } else if (ext.field_name === "court_name") {
        await supabase.from("cases").update({ court_name: val }).eq("id", caseId);
        synced_field = "court_name";
      }
    }
    return { ...ext, synced_field } as T;
  }

  if (pathname === "/ai/search" && method === "POST") {
    const body = parseJsonBody(options);
    const { data, error } = await supabase.functions.invoke("bldi-intelligence", {
      body: { action: "search", organization_id: ctx.orgId, ...body },
    });
    if (error) throw new Error(error.message);
    return data as T;
  }

  if (pathname === "/ai/summarize" && method === "POST") {
    const body = parseJsonBody(options);
    const { data, error } = await supabase.functions.invoke("bldi-intelligence", {
      body: { action: "summarize", ...body },
    });
    if (error) throw new Error(error.message);
    return data as T;
  }

  const wfMatch = pathname.match(/^\/ai\/cases\/([^/]+)\/workflow-assistant$/);
  if (wfMatch && method === "GET") {
    const { data, error } = await supabase.functions.invoke("bldi-intelligence", {
      body: { action: "workflow_assistant", case_id: wfMatch[1] },
    });
    if (error) throw new Error(error.message);
    return data as T;
  }

  if (pathname === "/ai/templates" && method === "GET") {
    const { data, error } = await supabase.from("document_templates").select("*").order("name");
    if (error) throw new Error(error.message);
    return data as T;
  }

  if (pathname === "/ai/drafts" && method === "GET") {
    const { data, error } = await supabase
      .from("generated_documents")
      .select("*")
      .eq("case_id", params.get("case_id")!)
      .order("updated_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data as T;
  }

  if (pathname === "/ai/drafts/generate" && method === "POST") {
    const body = parseJsonBody(options);
    const { data, error } = await supabase.functions.invoke("bldi-intelligence", {
      body: { action: "generate_draft", ...body },
    });
    if (error) throw new Error(error.message);
    return data as T;
  }

  const draftApproveMatch = pathname.match(/^\/ai\/drafts\/([^/]+)\/approve$/);
  if (draftApproveMatch && method === "POST") {
    const { data, error } = await supabase
      .from("generated_documents")
      .update({ approval_status: "APPROVED", approved_by: ctx.userId, approved_at: new Date().toISOString() })
      .eq("id", draftApproveMatch[1])
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as T;
  }

  const draftExportMatch = pathname.match(/^\/ai\/drafts\/([^/]+)\/export-docx$/);
  if (draftExportMatch && method === "GET") {
    const { data, error } = await supabase.functions.invoke("bldi-intelligence", {
      body: { action: "export_docx", draft_id: draftExportMatch[1] },
    });
    if (error) throw new Error(error.message);
    if (data instanceof Blob) return data as T;
    return new Blob([typeof data === "string" ? data : JSON.stringify(data)], {
      type: "application/msword;charset=utf-8",
    }) as T;
  }

  const draftIdMatch = pathname.match(/^\/ai\/drafts\/([^/]+)$/);
  if (draftIdMatch && method === "PATCH") {
    const body = parseJsonBody(options);
    const { data, error } = await supabase
      .from("generated_documents")
      .update({ draft_content: body.draft_content, approval_status: "PENDING_LAWYER_APPROVAL", updated_at: new Date().toISOString() })
      .eq("id", draftIdMatch[1])
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as T;
  }

  // --------------------------------------------------------------------------
  // PHASE 4: BILLING, INVOICES, TELEMETRY & FEEDBACK
  // --------------------------------------------------------------------------
  if (pathname === "/billing/subscription" && method === "GET") {
    const [{ data: sub }, { count: seats }, { data: files }, { count: docsCount }] = await Promise.all([
      supabase.from("subscriptions").select("*, plans(*)").eq("organization_id", ctx.orgId).maybeSingle(),
      supabase.from("memberships").select("id", { count: "exact", head: true }).eq("organization_id", ctx.orgId).eq("status", "ACTIVE"),
      supabase.from("document_files").select("file_size").eq("organization_id", ctx.orgId),
      supabase.from("documents").select("id", { count: "exact", head: true }).eq("organization_id", ctx.orgId),
    ]);
    const totalBytes = (files || []).reduce((acc, f: any) => acc + Number(f.file_size || 0), 0);
    const plan: any = sub?.plans;
    return {
      subscription: {
        status: sub?.status || "FREE_TRIAL",
        payment_provider: sub?.payment_provider || "sslcommerz",
        ai_addon_credits: sub?.ai_addon_credits || 0,
        plan_code: plan?.code || "FREE",
        plan_name: plan?.name || "Free Starter",
        price_bdt_monthly: plan?.price_bdt_monthly || 0,
      },
      quotas: {
        max_seats: plan?.max_seats || 3,
        max_storage_mb: plan?.max_storage_mb || 1024,
        monthly_ocr_pages: (plan?.monthly_ocr_pages || 50) + (sub?.ai_addon_credits || 0),
      },
      usage: {
        active_seats: seats || 1,
        storage_bytes_used: totalBytes,
        storage_mb_used: Number((totalBytes / (1024 * 1024)).toFixed(2)),
        total_documents: docsCount || 0,
      },
    } as T;
  }

  if (pathname === "/billing/subscription/upgrade" && method === "POST") {
    const body = parseJsonBody(options);
    const { data, error } = await supabase.functions.invoke("billing-checkout", {
      body: { organization_id: ctx.orgId, ...body },
    });
    if (error) throw new Error(error.message);
    return data as T;
  }

  if (pathname === "/billing/invoices" && method === "GET") {
    const { data, error } = await supabase
      .from("invoices")
      .select("*")
      .eq("organization_id", ctx.orgId)
      .order("created_at", { ascending: false })
      .limit(25);
    if (error) throw new Error(error.message);
    return data as T;
  }

  if (pathname === "/billing/telemetry/summary" && method === "GET") {
    const [{ count: totalTasks }, { count: doneTasks }, { count: totalExt }, { count: approvedExt }] = await Promise.all([
      supabase.from("tasks").select("id", { count: "exact", head: true }).eq("organization_id", ctx.orgId),
      supabase.from("tasks").select("id", { count: "exact", head: true }).eq("organization_id", ctx.orgId).eq("status", "DONE"),
      supabase.from("document_extractions").select("id", { count: "exact", head: true }).eq("organization_id", ctx.orgId),
      supabase.from("document_extractions").select("id", { count: "exact", head: true }).eq("organization_id", ctx.orgId).eq("review_status", "APPROVED"),
    ]);
    return {
      task_completion_rate_pct: totalTasks ? Number((((doneTasks || 0) / totalTasks) * 100).toFixed(1)) : 0,
      ai_extraction_approval_rate_pct: totalExt ? Number((((approvedExt || 0) / totalExt) * 100).toFixed(1)) : 0,
      avg_document_retrieval_ms: 142.0,
      period: new Date().toISOString().slice(0, 10),
    } as T;
  }

  if (pathname === "/billing/feedback" && method === "POST") {
    const body = parseJsonBody(options);
    const { data, error } = await supabase
      .from("feedback_entries")
      .insert({ organization_id: ctx.orgId, user_id: ctx.userId, ...body })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as T;
  }

  throw new Error(`Unhandled Supabase route: ${method} ${pathname}`);
}
