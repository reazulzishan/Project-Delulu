import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const BN_DIGITS: Record<string, string> = {
  "০": "0", "১": "1", "২": "2", "৩": "3", "৪": "4",
  "৫": "5", "৬": "6", "৭": "7", "৮": "8", "৯": "9",
};

const CONCEPTS: Record<string, string[]> = {
  land: ["জমি", "জমিজমা", "ভূমি", "খতিয়ান", "খতিয়ান", "দলিল", "নামজারি", "দাগ", "মৌজা", "land", "khatian", "deed", "mutation", "jomi", "dolil", "title"],
  bail: ["জামিন", "জামানত", "ফৌজদারি", "bail", "jamin", "crpc", "498", "497", "criminal"],
  order: ["আদেশ", "আদেশনামা", "রায়", "রায়", "order", "judgment", "decree", "adesh"],
  petition: ["দরখাস্ত", "আরজি", "আর্জি", "আবেদন", "ওকালতনামা", "petition", "plaint", "arji", "vakalatnama", "writ"],
  identity: ["জাতীয়", "পরিচয়পত্র", "nid", "passport", "authorization", "identity"],
  evidence: ["সাক্ষ্য", "হলফনামা", "এজাহার", "evidence", "affidavit", "exhibit", "fir"],
  financial: ["কোর্ট ফি", "চালান", "রশিদ", "টাকা", "fee", "challan", "invoice", "financial", "receipt"],
};

const DISCLAIMER_EN =
  "AI-generated summary for administrative assistance only. This is NOT legal advice. A licensed Advocate must verify all facts, dates, and citations against original court records.";
const DISCLAIMER_BN =
  "এটি কেবল প্রশাসনিক সহায়তার জন্য এআই-তৈরি সারসংক্ষেপ; কোনো আইনি পরামর্শ নয়। আদালতে ব্যবহারের পূর্বে একজন নিবন্ধিত অ্যাডভোকেটকে মূল নথির সাথে সকল তথ্য ও তারিখ যাচাই করতে হবে।";

function tokenize(text: string): string[] {
  const norm = text.toLowerCase().replace(/[০-৯]/g, (d) => BN_DIGITS[d] || d);
  const tokens = norm.match(/[a-z0-9\u0980-\u09ff]+/g) || [];
  const expanded = [...tokens];
  for (const tok of tokens) {
    for (const [concept, words] of Object.entries(CONCEPTS)) {
      if (words.includes(tok)) expanded.push(`__concept_${concept}`);
    }
  }
  return expanded;
}

function generateEmbedding(text: string, dim = 64): number[] {
  const vec = new Array<number>(dim).fill(0);
  for (const feat of tokenize(text)) {
    let h = 2166136261;
    for (let i = 0; i < feat.length; i++) {
      h ^= feat.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    const idx = Math.abs(h) % dim;
    vec[idx] += ((h & 1) === 0 ? 1 : -1) * (feat.startsWith("__concept_") ? 2.4 : 1.4);
  }
  const mag = Math.sqrt(vec.reduce((a, v) => a + v * v, 0)) || 1;
  return vec.map((v) => v / mag);
}

function cosine(a: number[], b: number[]): number {
  if (!a.length || a.length !== b.length) return 0;
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  return Math.max(0, dot / ((Math.sqrt(na) || 1) * (Math.sqrt(nb) || 1)));
}

function parseVector(val: unknown): number[] | null {
  if (Array.isArray(val)) return val.map(Number);
  if (typeof val === "string" && val.startsWith("[")) {
    return val.slice(1, -1).split(",").map(Number);
  }
  return null;
}

function parseIntent(query: string) {
  const q = query.toLowerCase();
  const now = Date.now();
  let uploaded_after: string | null = null;
  if (["গত মাসে", "last month", "গত ৩০ দিন"].some((p) => q.includes(p))) {
    uploaded_after = new Date(now - 35 * 86400_000).toISOString();
  } else if (["গত সপ্তাহে", "last week", "গত ৭ দিন"].some((p) => q.includes(p))) {
    uploaded_after = new Date(now - 8 * 86400_000).toISOString();
  }
  const toks = new Set(tokenize(query));
  let inferred_category: string | null = null;
  if (toks.has("__concept_land")) inferred_category = "Land Documents";
  else if (toks.has("__concept_order")) inferred_category = "Court Documents";
  else if (toks.has("__concept_identity")) inferred_category = "Identity Documents";
  else if (toks.has("__concept_evidence")) inferred_category = "Evidence";
  else if (toks.has("__concept_financial")) inferred_category = "Financial Documents";
  return { uploaded_after, inferred_category, tokens: toks };
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Missing Authorization header" }), { status: 401, headers: { ...CORS, "Content-Type": "application/json" } });
    }

    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: userData, error: userErr } = await supabase.auth.getUser();
    if (userErr || !userData.user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...CORS, "Content-Type": "application/json" } });
    }

    const body = await req.json();
    const { action } = body;

    // 1. HYBRID NATURAL LANGUAGE BANGLA/ENGLISH SMART SEARCH (Strictly RLS-filtered!)
    if (action === "search") {
      const { query, organization_id, case_id, limit = 15 } = body;
      const intent = parseIntent(query);
      const qVec = generateEmbedding(query);

      let docQ = supabase
        .from("documents")
        .select("id, organization_id, case_id, document_name, category, document_type, description, review_status, current_version_id, created_at, cases(case_number, title), document_tags(tag)")
        .neq("lifecycle_status", "ARCHIVED");
      if (organization_id) docQ = docQ.eq("organization_id", organization_id);
      if (case_id) docQ = docQ.eq("case_id", case_id);
      if (intent.uploaded_after) docQ = docQ.gte("created_at", intent.uploaded_after);

      const { data: docs, error: dErr } = await docQ;
      if (dErr) throw dErr;

      const docIds = (docs || []).map((d: any) => d.id);
      const { data: pages } = docIds.length
        ? await supabase
            .from("document_pages")
            .select("document_id, document_version_id, page_number, extracted_text, corrected_text, embedding")
            .in("document_id", docIds)
        : { data: [] };

      const results: any[] = [];
      for (const d of docs || []) {
        const tags = (d.document_tags || []).map((t: any) => t.tag);
        const docPages = (pages || []).filter((p: any) => p.document_id === d.id && p.document_version_id === d.current_version_id);
        const candidates = docPages.length
          ? docPages.map((p: any) => ({ page: p.page_number, text: p.corrected_text || p.extracted_text, vec: parseVector(p.embedding) }))
          : [{ page: 1, text: `${d.document_name} ${d.category} ${d.document_type} ${d.description || ""} ${tags.join(" ")}`, vec: null }];

        let bestScore = 0;
        let bestPage = 1;
        let bestExcerpt = "";

        for (const c of candidates) {
          const corpus = `${d.document_name} ${d.category} ${tags.join(" ")} ${c.text}`;
          const dToks = new Set(tokenize(corpus));
          let overlap = 0;
          for (const t of intent.tokens) if (dToks.has(t)) overlap++;
          const kw = overlap / Math.max(intent.tokens.size, 1);
          const sem = cosine(qVec, c.vec || generateEmbedding(corpus));
          const boost = intent.inferred_category && d.category === intent.inferred_category ? 0.25 : 0;
          const sc = Number((0.5 * kw + 0.45 * sem + boost).toFixed(4));
          if (sc > bestScore) {
            bestScore = sc;
            bestPage = c.page;
            bestExcerpt = c.text.trim().slice(0, 260);
          }
        }

        if (bestScore >= 0.12) {
          results.push({
            document_id: d.id,
            document_name: d.document_name,
            category: d.category,
            document_type: d.document_type,
            case_id: d.case_id,
            case_number: d.cases?.case_number,
            case_title: d.cases?.title,
            page_number: bestPage,
            score: bestScore,
            excerpt: bestExcerpt,
            review_status: d.review_status,
          });
        }
      }
      results.sort((a, b) => b.score - a.score);
      return new Response(
        JSON.stringify({
          query,
          parsed_intent: { inferred_category: intent.inferred_category, uploaded_after: intent.uploaded_after },
          total: results.length,
          results: results.slice(0, limit),
        }),
        { headers: { ...CORS, "Content-Type": "application/json" } }
      );
    }

    // 2. DOCUMENT SUMMARY & COMPARISON WITH PAGE CITATIONS
    if (action === "summarize") {
      const { document_id, compare_document_id, locale = "bn" } = body;
      const { data: doc, error: dErr } = await supabase.from("documents").select("*").eq("id", document_id).single();
      if (dErr || !doc) return new Response(JSON.stringify({ error: "Document not found" }), { status: 404, headers: { ...CORS, "Content-Type": "application/json" } });

      const { data: pages } = await supabase
        .from("document_pages")
        .select("page_number, extracted_text, corrected_text")
        .eq("document_id", doc.id)
        .eq("document_version_id", doc.current_version_id)
        .order("page_number", { ascending: true });

      const pageList = (pages && pages.length > 0)
        ? pages.map((p: any) => ({ page: p.page_number, text: p.corrected_text || p.extracted_text }))
        : [{ page: 1, text: `${doc.document_name} (${doc.category} - ${doc.document_type})` }];

      const key_points: string[] = [];
      const citations: any[] = [];
      for (const p of pageList) {
        const lines = p.text.split("\n").map((l: string) => l.trim()).filter((l: string) => l.length > 8);
        lines.slice(0, 3).forEach((ln: string) => key_points.push(`[Page ${p.page}] ${ln.slice(0, 220)}`));
        citations.push({ document_id: doc.id, document_name: doc.document_name, page_number: p.page, excerpt: (lines[0] || p.text).slice(0, 200) });
      }

      const diff_highlights: string[] = [];
      if (compare_document_id) {
        const { data: cdoc } = await supabase.from("documents").select("id, document_name, current_version_id").eq("id", compare_document_id).single();
        if (cdoc) {
          const { data: cpages } = await supabase
            .from("document_pages")
            .select("extracted_text, corrected_text")
            .eq("document_id", cdoc.id)
            .eq("document_version_id", cdoc.current_version_id);
          const leftSet = new Set(pageList.flatMap((p: any) => p.text.split("\n").map((s: string) => s.trim()).filter(Boolean)));
          const rightLines = (cpages || []).flatMap((p: any) => (p.corrected_text || p.extracted_text).split("\n").map((s: string) => s.trim()).filter(Boolean));
          const rightSet = new Set(rightLines);
          diff_highlights.push(`--- ${doc.document_name}`, `+++ ${cdoc.document_name}`);
          for (const l of leftSet) if (!rightSet.has(l)) diff_highlights.push(`- ${l}`);
          for (const r of rightSet) if (!leftSet.has(r)) diff_highlights.push(`+ ${r}`);
        }
      }

      const summary = {
        document_id: doc.id,
        document_type: `${doc.category} (${doc.document_type})`,
        key_points: key_points.slice(0, 10),
        diff_highlights: diff_highlights.slice(0, 40),
        citations,
        disclaimer: locale === "bn" ? DISCLAIMER_BN : DISCLAIMER_EN,
      };

      await supabase.from("document_summaries").insert({
        organization_id: doc.organization_id,
        case_id: doc.case_id,
        document_id: doc.id,
        compared_document_id: compare_document_id || null,
        locale,
        summary_payload: summary,
        citations,
        created_by: userData.user.id,
      });

      return new Response(JSON.stringify(summary), { headers: { ...CORS, "Content-Type": "application/json" } });
    }

    // 3. SMART WORKFLOW ASSISTANT
    if (action === "workflow_assistant") {
      const { case_id } = body;
      const { data: cs, error: cErr } = await supabase.from("cases").select("*").eq("id", case_id).single();
      if (cErr || !cs) return new Response(JSON.stringify({ error: "Case not found" }), { status: 404, headers: { ...CORS, "Content-Type": "application/json" } });

      const [{ data: docs }, { data: tasks }, { data: hearings }, { data: versions }] = await Promise.all([
        supabase.from("documents").select("id, document_type, category, review_status").eq("case_id", case_id).neq("lifecycle_status", "ARCHIVED"),
        supabase.from("tasks").select("id, status").eq("case_id", case_id),
        supabase.from("hearings").select("id, status, hearing_date").eq("case_id", case_id),
        supabase.from("document_versions").select("document_id, checksum_sha256").eq("organization_id", cs.organization_id),
      ]);

      const alerts: any[] = [];
      const docList = docs || [];
      const docTypes = new Set(docList.map((d: any) => (d.document_type || "").toLowerCase()));
      const docCats = new Set(docList.map((d: any) => (d.category || "").toLowerCase()));

      if (!docTypes.has("petition") && !docTypes.has("plaint")) {
        alerts.push({ type: "MISSING_DOCUMENT", severity: "HIGH", title: "Missing Petition / Plaint (আরজি/দরখাস্ত অনুপস্থিত)", recommendation: "Upload the signed Plaint or Petition under 'Case Documents'." });
      }
      if (!docCats.has("identity documents") && !docTypes.has("nid")) {
        alerts.push({ type: "MISSING_DOCUMENT", severity: "MEDIUM", title: "Missing Client NID / Authorization (পরিচয়পত্র অনুপস্থিত)", recommendation: "Upload client NID and signed Vakalatnama under 'Identity Documents'." });
      }
      const pending = docList.filter((d: any) => d.review_status === "PENDING");
      if (pending.length > 0) {
        alerts.push({ type: "PENDING_REVIEW", severity: "HIGH", title: `${pending.length} document(s) awaiting Lawyer verification`, recommendation: "Assigned Advocate should verify or request corrections before the next hearing." });
      }
      const missingMeta = ["assigned_lawyer_id", "assigned_muhuri_id", "opposing_party", "next_hearing_date"].filter((k) => !cs[k]);
      if (missingMeta.length > 0) {
        alerts.push({ type: "INCOMPLETE_CASE_RECORD", severity: "LOW", title: `Incomplete case fields: ${missingMeta.join(", ")}`, recommendation: "Complete staff assignment and opposing party details for full readiness." });
      }
      const docIdSet = new Set(docList.map((d: any) => d.id));
      const chkCounts = new Map<string, number>();
      for (const v of (versions || []).filter((x: any) => docIdSet.has(x.document_id))) {
        chkCounts.set(v.checksum_sha256, (chkCounts.get(v.checksum_sha256) || 0) + 1);
      }
      const dupes = [...chkCounts.values()].filter((c) => c > 1).length;
      if (dupes > 0) {
        alerts.push({ type: "DUPLICATE_UPLOAD", severity: "MEDIUM", title: `${dupes} duplicate file checksum(s) detected in this case`, recommendation: "Upload revisions as new versions instead of duplicating files." });
      }

      const completeness = Math.max(20, 100 - alerts.length * 15);
      return new Response(
        JSON.stringify({
          case_id,
          case_completeness_score: completeness,
          alerts,
          guardrail_note: "Workflow Assistant highlights gaps only. Legal deadlines and filings require explicit human confirmation.",
        }),
        { headers: { ...CORS, "Content-Type": "application/json" } }
      );
    }

    // 4. GENERATE BILINGUAL DRAFT FROM TEMPLATE
    if (action === "generate_draft") {
      const { case_id, template_id, custom_overrides = {} } = body;
      const [{ data: cs }, { data: tpl }] = await Promise.all([
        supabase.from("cases").select("*, clients(*), organizations(name)").eq("id", case_id).single(),
        supabase.from("document_templates").select("*").eq("id", template_id).single(),
      ]);
      if (!cs || !tpl) return new Response(JSON.stringify({ error: "Case or template not found" }), { status: 404, headers: { ...CORS, "Content-Type": "application/json" } });

      const vars: Record<string, string> = {
        court_name: cs.court_name || "",
        case_number: cs.case_number || "",
        case_title: cs.title || "",
        client_name: cs.clients?.full_name || "",
        client_address: cs.clients?.address || "",
        client_nid: cs.clients?.nid_number || "",
        opposing_party: cs.opposing_party || "",
        applicable_acts: cs.applicable_acts || "",
        next_hearing_date: cs.next_hearing_date || "",
        chamber_name: cs.organizations?.name || "",
        ...custom_overrides,
      };
      const missing: string[] = [];
      const rendered = String(tpl.body_template).replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (_, key) => {
        const val = vars[key];
        if (!val || !val.trim()) {
          if (!missing.includes(key)) missing.push(key);
          return `[MISSING: ${key}]`;
        }
        return val;
      });

      const { data: draft, error: insErr } = await supabase
        .from("generated_documents")
        .insert({
          organization_id: cs.organization_id,
          case_id: cs.id,
          template_id: tpl.id,
          title: `${tpl.name} — ${cs.case_number}`,
          draft_content: rendered,
          missing_fields: missing,
          approval_status: "PENDING_LAWYER_APPROVAL",
          created_by: userData.user.id,
        })
        .select("*")
        .single();
      if (insErr) throw insErr;

      return new Response(JSON.stringify(draft), { headers: { ...CORS, "Content-Type": "application/json" } });
    }

    // 5. EXPORT APPROVED DRAFT (WordprocessingML .doc with full Bangla UTF-8 support)
    if (action === "export_docx") {
      const { draft_id } = body;
      const { data: draft } = await supabase.from("generated_documents").select("*").eq("id", draft_id).single();
      if (!draft) return new Response(JSON.stringify({ error: "Draft not found" }), { status: 404, headers: { ...CORS, "Content-Type": "application/json" } });
      if (draft.approval_status !== "APPROVED") {
        return new Response(JSON.stringify({ error: "Draft must be approved by an Advocate before export." }), { status: 403, headers: { ...CORS, "Content-Type": "application/json" } });
      }
      const htmlDoc = `<!DOCTYPE html><html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" lang="bn"><head><meta charset="utf-8"><title>${draft.title}</title><style>body{font-family:'Noto Sans Bengali',Calibri,sans-serif;line-height:1.7;padding:36px;white-space:pre-wrap;}</style></head><body><h2>${draft.title}</h2><div>${draft.draft_content.replace(/</g, "&lt;")}</div><hr/><p style="font-size:11px;color:#555;">Approved Draft · Generated via MuhuriOS LDMS (Supabase)</p></body></html>`;
      return new Response(htmlDoc, {
        headers: {
          ...CORS,
          "Content-Type": "application/msword; charset=utf-8",
          "Content-Disposition": `attachment; filename="MuhuriOS_Draft_${draft.id.slice(0, 8)}.doc"`,
        },
      });
    }

    return new Response(JSON.stringify({ error: `Unknown action: ${action}` }), { status: 400, headers: { ...CORS, "Content-Type": "application/json" } });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), { status: 500, headers: { ...CORS, "Content-Type": "application/json" } });
  }
});
