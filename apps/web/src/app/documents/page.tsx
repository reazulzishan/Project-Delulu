"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Download, Plus, Search, Upload, X } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { LifecycleBadge, ProcessingBadge, RestrictedBadge, ReviewBadge } from "@/components/StatusBadges";
import { useToast } from "@/components/Toast";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/lib/auth";

export default function DocumentsVaultPage() {
  const { role } = useAuth();
  const { toast } = useToast();
  const qc = useQueryClient();

  const [category, setCategory] = useState("");
  const [reviewStatus, setReviewStatus] = useState("");
  const [lifecycleStatus, setLifecycleStatus] = useState("");
  const [q, setQ] = useState("");
  const [showUpload, setShowUpload] = useState(false);

  const [file, setFile] = useState<File | null>(null);
  const [caseId, setCaseId] = useState("");
  const [docName, setDocName] = useState("");
  const [docCategory, setDocCategory] = useState("Case Documents");
  const [docType, setDocType] = useState("Petition");
  const [docTags, setDocTags] = useState("");

  const { data: categories = [] } = useQuery({
    queryKey: ["doc-categories"],
    queryFn: () => apiFetch("/documents/categories"),
  });

  const { data: cases = [] } = useQuery({
    queryKey: ["cases-for-vault"],
    queryFn: () => apiFetch("/cases"),
    enabled: role !== "CLIENT",
  });

  const { data: docs = [], isLoading, isError, error, refetch } = useQuery({
    queryKey: ["vault-docs", category, reviewStatus, lifecycleStatus, q],
    queryFn: () => {
      const p = new URLSearchParams();
      if (category) p.set("category", category);
      if (reviewStatus) p.set("review_status", reviewStatus);
      if (lifecycleStatus) p.set("lifecycle_status", lifecycleStatus);
      if (q) p.set("q", q);
      return apiFetch(`/documents?${p.toString()}`);
    },
  });

  const uploadMut = useMutation({
    mutationFn: async () => {
      if (!file || !caseId) throw new Error("Select both a case and a PDF/JPG/PNG file.");
      const fd = new FormData();
      fd.append("file", file);
      fd.append("case_id", caseId);
      fd.append("document_name", docName || file.name);
      fd.append("category", docCategory);
      fd.append("document_type", docType);
      if (docTags) fd.append("tags", docTags);
      fd.append("trigger_ai", "true");
      return apiFetch("/documents/upload", { method: "POST", body: fd });
    },
    onSuccess: (d) => {
      toast(`Uploaded '${d.document_name}' & ran BLDI OCR.`);
      setShowUpload(false);
      setFile(null);
      setDocName("");
      setDocTags("");
      qc.invalidateQueries({ queryKey: ["vault-docs"] });
    },
    onError: (e: any) => toast(e.message, "error"),
  });

  const verifyMut = useMutation({
    mutationFn: (docId: string) =>
      apiFetch(`/documents/${docId}/review`, {
        method: "POST",
        body: JSON.stringify({ decision: "VERIFIED", comments: "Verified from LDMS Vault" }),
      }),
    onSuccess: () => {
      toast("Document verified.");
      qc.invalidateQueries({ queryKey: ["vault-docs"] });
    },
    onError: (e: any) => toast(e.message, "error"),
  });

  const handleDownload = async (docId: string) => {
    try {
      const res = await apiFetch(`/documents/${docId}/download-url`);
      window.open(res.download_url, "_blank", "noopener,noreferrer");
    } catch (e: any) {
      toast(e.message, "error");
    }
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">LDMS Document Vault (নথিপত্র ভল্ট)</h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Immutable private storage, SHA-256 integrity, version history, and 3 independent lifecycle statuses.
            </p>
          </div>
          {role !== "CLIENT" && (
            <button onClick={() => setShowUpload(!showUpload)} className="btn-primary">
              <Plus className="w-4 h-4" /> Upload Document
            </button>
          )}
        </div>

        {showUpload && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              uploadMut.mutate();
            }}
            className="card p-5 space-y-3"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                <Upload className="w-4 h-4 text-chamber-700" /> Quick Upload to LDMS Vault
              </h2>
              <button type="button" onClick={() => setShowUpload(false)} className="text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <select required value={caseId} onChange={(e) => setCaseId(e.target.value)} className="input-field py-2 text-xs">
                <option value="">Select Target Case *</option>
                {cases.map((c: any) => (
                  <option key={c.id} value={c.id}>
                    {c.case_number} — {c.title}
                  </option>
                ))}
              </select>
              <input
                required
                placeholder="Document Name *"
                value={docName}
                onChange={(e) => setDocName(e.target.value)}
                className="input-field py-2 text-xs"
              />
              <select value={docCategory} onChange={(e) => setDocCategory(e.target.value)} className="input-field py-2 text-xs">
                {categories.map((c: any) => (
                  <option key={c.code} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
              <input
                placeholder="Document Type (Plaint, Khatian, Order...)"
                value={docType}
                onChange={(e) => setDocType(e.target.value)}
                className="input-field py-2 text-xs"
              />
              <input
                placeholder="Tags (comma-separated)"
                value={docTags}
                onChange={(e) => setDocTags(e.target.value)}
                className="input-field py-2 text-xs"
              />
              <input
                type="file"
                required
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="text-xs self-center"
              />
            </div>
            <div className="flex justify-end">
              <button type="submit" disabled={uploadMut.isPending} className="btn-primary">
                {uploadMut.isPending ? "Uploading & Running OCR..." : "Upload & Index"}
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search document name..."
              className="input-field pl-10 py-2 text-xs"
            />
          </div>
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="input-field py-2 text-xs">
            <option value="">All Categories</option>
            {categories.map((c: any) => (
              <option key={c.code} value={c.name}>
                {c.name} {c.name_bn ? `(${c.name_bn})` : ""}
              </option>
            ))}
          </select>
          <select value={reviewStatus} onChange={(e) => setReviewStatus(e.target.value)} className="input-field py-2 text-xs">
            <option value="">All Review Statuses</option>
            <option value="PENDING">Pending Review</option>
            <option value="NEEDS_CORRECTION">Needs Correction</option>
            <option value="VERIFIED">Verified</option>
          </select>
          <select value={lifecycleStatus} onChange={(e) => setLifecycleStatus(e.target.value)} className="input-field py-2 text-xs">
            <option value="">All Lifecycles</option>
            <option value="ACTIVE">Active</option>
            <option value="DRAFT">Draft</option>
            <option value="ARCHIVED">Archived</option>
          </select>
        </div>

        <div className="card divide-y divide-slate-100 overflow-hidden">
          {isLoading ? (
            <div className="p-6 text-xs text-slate-500">Loading documents...</div>
          ) : isError ? (
            <div className="p-6 text-xs text-rose-600 flex items-center justify-between gap-3">
              <span>Failed to load documents: {error instanceof Error ? error.message : "Query error"}</span>
              <button type="button" onClick={() => refetch()} className="btn-secondary py-1 px-3">
                Retry
              </button>
            </div>
          ) : docs.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">No documents match your filters.</div>
          ) : (
            docs.map((d: any) => (
              <div key={d.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <Link href={`/cases/${d.case_id}`} className="font-bold text-sm text-chamber-900 hover:underline">
                      {d.document_name}
                    </Link>
                    <span className="text-[11px] font-mono bg-slate-100 px-1.5 py-0.5 rounded">v{d.current_version_number}</span>
                    {d.is_restricted && <RestrictedBadge />}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    Case: <strong>{d.case_number}</strong> · {d.category} ({d.document_type}) · By {d.uploaded_by_name}
                  </div>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    <ProcessingBadge status={d.processing_status} />
                    <ReviewBadge status={d.review_status} />
                    <LifecycleBadge status={d.lifecycle_status} />
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button onClick={() => handleDownload(d.id)} className="btn-secondary">
                    <Download className="w-3.5 h-3.5" /> Presigned View
                  </button>
                  {(role === "LAWYER" || role === "ADMIN") && d.review_status !== "VERIFIED" && (
                    <button onClick={() => verifyMut.mutate(d.id)} className="btn-success">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Verify
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </AppShell>
  );
}
