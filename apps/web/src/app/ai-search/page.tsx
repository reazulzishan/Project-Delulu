"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Download, Search, ShieldAlert, Sparkles } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { ReviewBadge } from "@/components/StatusBadges";
import { useToast } from "@/components/Toast";
import { apiFetch } from "@/lib/api";

function AiSearchInner() {
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const initialQ = searchParams.get("q") || "গত মাসে upload করা জমি সংক্রান্ত document দেখাও";

  const [query, setQuery] = useState(initialQ);
  const [caseId, setCaseId] = useState("");
  const [activeSummary, setActiveSummary] = useState<any>(null);

  const { data: cases = [] } = useQuery({
    queryKey: ["cases-for-search"],
    queryFn: () => apiFetch("/cases"),
  });

  const searchMut = useMutation({
    mutationFn: ({ q, cid }: { q: string; cid?: string }) =>
      apiFetch("/ai/search", {
        method: "POST",
        body: JSON.stringify({ query: q, case_id: cid || undefined }),
      }),
    onError: (e: any) => toast(e.message, "error"),
  });

  useEffect(() => {
    const paramQ = searchParams.get("q");
    if (paramQ) {
      setQuery(paramQ);
      searchMut.mutate({ q: paramQ });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const handleDownload = async (docId: string) => {
    try {
      const res = await apiFetch(`/documents/${docId}/download-url`);
      window.open(res.download_url, "_blank", "noopener,noreferrer");
    } catch (e: any) {
      toast(e.message, "error");
    }
  };

  const handleQuickSummary = async (docId: string) => {
    try {
      const res = await apiFetch("/ai/summarize", {
        method: "POST",
        body: JSON.stringify({ document_id: docId, locale: "bn" }),
      });
      setActiveSummary(res);
    } catch (e: any) {
      toast(e.message, "error");
    }
  };

  const presets = [
    "গত মাসে upload করা জমি সংক্রান্ত document দেখাও",
    "RS Khatian 4512 Dhanmondi land deed",
    "Bail petition Section 498 CrPC order",
  ];

  return (
    <div className="space-y-6">
      <div>
        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-700 uppercase tracking-wider">
          <Sparkles className="w-4 h-4" /> Phase 3 · Bangla Legal Document Intelligence (BLDI)
        </div>
        <h1 className="text-2xl font-bold text-slate-900 mt-1">
          Natural Language Smart Search (বাংলা ও ইংরেজি স্মার্ট সার্চ)
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Hybrid keyword + semantic search with Bangla temporal &amp; legal intent understanding, strictly scoped to your Chamber &amp; RBAC permissions.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (query.trim()) searchMut.mutate({ q: query, cid: caseId });
        }}
        className="card p-5 space-y-3"
      >
        <div className="flex flex-col md:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask in Bangla or English..."
              className="input-field pl-10"
            />
          </div>
          <select
            value={caseId}
            onChange={(e) => setCaseId(e.target.value)}
            className="input-field md:w-56"
          >
            <option value="">All Chamber Cases</option>
            {cases.map((c: any) => (
              <option key={c.id} value={c.id}>
                {c.case_number}
              </option>
            ))}
          </select>
          <button
            type="submit"
            disabled={searchMut.isPending}
            className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm transition"
          >
            {searchMut.isPending ? "Searching..." : "Smart Search"}
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {presets.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => {
                setQuery(p);
                searchMut.mutate({ q: p, cid: caseId });
              }}
              className="text-[11px] font-medium px-3 py-1 rounded-full bg-indigo-50 text-indigo-800 hover:bg-indigo-100 border border-indigo-200 transition"
            >
              {p}
            </button>
          ))}
        </div>
      </form>

      {searchMut.data && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <span>
              Found <strong>{searchMut.data.total}</strong> authorized document match(es)
            </span>
            <div className="flex gap-2">
              {searchMut.data.parsed_intent?.inferred_category && (
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold">
                  Category Intent: {searchMut.data.parsed_intent.inferred_category}
                </span>
              )}
              {searchMut.data.parsed_intent?.uploaded_after && (
                <span className="px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-800 border border-sky-200 font-semibold">
                  Temporal Filter Applied
                </span>
              )}
            </div>
          </div>

          <div className="space-y-3">
            {searchMut.data.results.map((r: any) => (
              <div key={`${r.document_id}-${r.page_number}`} className="card p-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <Link href={`/cases/${r.case_id}`} className="font-bold text-sm text-chamber-900 hover:underline">
                      {r.document_name}
                    </Link>
                    <div className="text-xs text-slate-500 mt-0.5">
                      Case: <strong>{r.case_number}</strong> · {r.category} ·{" "}
                      <span className="text-indigo-700 font-bold">Page {r.page_number}</span> · Relevance:{" "}
                      <strong>{Math.round(r.score * 100)}%</strong>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <ReviewBadge status={r.review_status} />
                    <button onClick={() => handleDownload(r.document_id)} className="btn-secondary py-1.5 px-2.5">
                      <Download className="w-3.5 h-3.5" /> View
                    </button>
                    <button
                      onClick={() => handleQuickSummary(r.document_id)}
                      className="px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-800 text-xs font-bold border border-indigo-200"
                    >
                      AI Summary
                    </button>
                  </div>
                </div>
                <p className="text-xs text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-100 leading-relaxed">
                  &ldquo;{r.excerpt}&rdquo;
                </p>

                {activeSummary && activeSummary.document_id === r.document_id && (
                  <div className="p-3.5 rounded-xl bg-indigo-50/70 border border-indigo-200 text-xs space-y-2">
                    <div className="font-bold text-indigo-950">Cited AI Summary ({activeSummary.document_type})</div>
                    <ul className="list-disc pl-4 space-y-1 text-slate-700">
                      {activeSummary.key_points?.map((kp: string, idx: number) => (
                        <li key={idx}>{kp}</li>
                      ))}
                    </ul>
                    <div className="text-[11px] text-amber-900 bg-amber-50 p-2 rounded border border-amber-200">
                      {activeSummary.disclaimer}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
        <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
        <span>
          BLDI Guardrail: Results strictly respect multi-tenant organization isolation and RBAC permissions, citing exact source pages. Administrative assistance only — never legal advice.
        </span>
      </div>
    </div>
  );
}

export default function AiSmartSearchPage() {
  return (
    <AppShell>
      <Suspense fallback={<div className="text-xs text-slate-500">Loading BLDI Search...</div>}>
        <AiSearchInner />
      </Suspense>
    </AppShell>
  );
}
