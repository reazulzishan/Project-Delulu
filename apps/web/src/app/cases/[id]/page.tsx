"use client";

import React, { useState } from "react";
import { useParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  Archive,
  CalendarDays,
  CheckCircle2,
  Clock,
  Download,
  FilePlus2,
  FileText,
  GitCompare,
  History,
  MessageSquare,
  Plus,
  RefreshCw,
  Save,
  Share2,
  Sparkles,
  Upload,
  UserCheck,
  Users,
  XCircle,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { LifecycleBadge, ProcessingBadge, RestrictedBadge, ReviewBadge } from "@/components/StatusBadges";
import { useToast } from "@/components/Toast";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/lib/auth";

export default function CaseDetailPage() {
  const params = useParams();
  const caseId = String(params.id);
  const { role } = useAuth();
  const { toast } = useToast();
  const qc = useQueryClient();

  const [tab, setTab] = useState<"documents" | "hearings" | "parties" | "timeline" | "ai">("documents");

  // Upload v1 state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [docName, setDocName] = useState("");
  const [docCategory, setDocCategory] = useState("Case Documents");
  const [docType, setDocType] = useState("Petition");
  const [docTags, setDocTags] = useState("");
  const [docDesc, setDocDesc] = useState("");
  const [isRestricted, setIsRestricted] = useState(false);
  const [triggerAi, setTriggerAi] = useState(true);

  // Active document inspector state
  const [activeDocId, setActiveDocId] = useState<string | null>(null);
  const [inspectorTab, setInspectorTab] = useState<"overview" | "ocr" | "versions" | "share" | "audit">("overview");
  const [newVersionFile, setNewVersionFile] = useState<File | null>(null);
  const [newVersionLabel, setNewVersionLabel] = useState("Revised");
  const [newVersionNotes, setNewVersionNotes] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [shareUserId, setShareUserId] = useState("");
  const [shareEmail, setShareEmail] = useState("");
  const [shareHours, setShareHours] = useState(72);
  const [editingOcrPage, setEditingOcrPage] = useState<{ page: number; text: string } | null>(null);
  const [extractionEdits, setExtractionEdits] = useState<Record<string, string>>({});
  const [compareDocId, setCompareDocId] = useState("");
  const [summaryLocale, setSummaryLocale] = useState<"bn" | "en">("bn");
  const [summaryData, setSummaryData] = useState<any>(null);

  // Hearings & Tasks state
  const [hearingForm, setHearingForm] = useState({ hearing_date: "", court_room: "", serial_number: "", purpose: "" });
  const [outcomeHearing, setOutcomeHearing] = useState<any>(null);
  const [outcomeNotes, setOutcomeNotes] = useState("");
  const [outcomeNextDate, setOutcomeNextDate] = useState("");
  const [taskForm, setTaskForm] = useState({ title: "", priority: "HIGH", due_date: "", assigned_to_id: "" });
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [commentBody, setCommentBody] = useState("");

  // Parties state
  const [partyForm, setPartyForm] = useState({ role: "PLAINTIFF", name: "", name_bn: "", contact_info: "", is_our_client: false });

  // Drafts state
  const [activeDraft, setActiveDraft] = useState<any>(null);

  const { data: caseData } = useQuery({
    queryKey: ["case", caseId],
    queryFn: () => apiFetch(`/cases/${caseId}`),
  });
  const { data: docs = [] } = useQuery({
    queryKey: ["case-docs", caseId],
    queryFn: () => apiFetch(`/documents?case_id=${caseId}`),
  });
  const { data: activeDocDetail } = useQuery({
    queryKey: ["doc-detail", activeDocId],
    queryFn: () => apiFetch(`/documents/${activeDocId}`),
    enabled: !!activeDocId,
  });
  const { data: hearings = [] } = useQuery({
    queryKey: ["case-hearings", caseId],
    queryFn: () => apiFetch(`/hearings/cause-list?bucket=all&case_id=${caseId}`),
    enabled: role !== "CLIENT",
  });
  const { data: tasks = [] } = useQuery({
    queryKey: ["case-tasks", caseId],
    queryFn: () => apiFetch(`/tasks?case_id=${caseId}`),
    enabled: role !== "CLIENT",
  });
  const { data: taskComments = [] } = useQuery({
    queryKey: ["task-comments", activeTaskId],
    queryFn: () => apiFetch(`/tasks/${activeTaskId}/comments`),
    enabled: !!activeTaskId,
  });
  const { data: timeline = [] } = useQuery({
    queryKey: ["case-timeline", caseId],
    queryFn: () => apiFetch(`/cases/${caseId}/timeline`),
  });
  const { data: members = [] } = useQuery({
    queryKey: ["org-members"],
    queryFn: () => apiFetch("/organizations/members"),
    enabled: role !== "CLIENT",
  });
  const { data: categories = [] } = useQuery({
    queryKey: ["doc-categories"],
    queryFn: () => apiFetch("/documents/categories"),
  });
  const { data: workflowReport, refetch: refetchWorkflow } = useQuery({
    queryKey: ["case-workflow", caseId],
    queryFn: () => apiFetch(`/ai/cases/${caseId}/workflow-assistant`),
    enabled: tab === "ai" && role !== "CLIENT",
  });
  const { data: templates = [] } = useQuery({
    queryKey: ["ai-templates"],
    queryFn: () => apiFetch("/ai/templates"),
    enabled: tab === "ai" && role !== "CLIENT",
  });
  const { data: savedDrafts = [] } = useQuery({
    queryKey: ["case-drafts", caseId],
    queryFn: () => apiFetch(`/ai/drafts?case_id=${caseId}`),
    enabled: tab === "ai" && role !== "CLIENT",
  });

  const refreshAll = () => {
    qc.invalidateQueries({ queryKey: ["case", caseId] });
    qc.invalidateQueries({ queryKey: ["case-docs", caseId] });
    qc.invalidateQueries({ queryKey: ["case-timeline", caseId] });
    qc.invalidateQueries({ queryKey: ["case-hearings", caseId] });
    qc.invalidateQueries({ queryKey: ["case-tasks", caseId] });
    qc.invalidateQueries({ queryKey: ["case-drafts", caseId] });
    if (activeDocId) qc.invalidateQueries({ queryKey: ["doc-detail", activeDocId] });
  };

  const updateCaseMut = useMutation({
    mutationFn: (patch: Record<string, any>) =>
      apiFetch(`/cases/${caseId}`, { method: "PATCH", body: JSON.stringify(patch) }),
    onSuccess: () => {
      toast("Case updated and logged to timeline.");
      refreshAll();
    },
    onError: (e: any) => toast(e.message, "error"),
  });

  const uploadMut = useMutation({
    mutationFn: async () => {
      if (!selectedFile) throw new Error("Choose a PDF, JPG, or PNG file first.");
      const fd = new FormData();
      fd.append("file", selectedFile);
      fd.append("case_id", caseId);
      fd.append("document_name", docName || selectedFile.name);
      fd.append("document_type", docType);
      fd.append("category", docCategory);
      if (docDesc) fd.append("description", docDesc);
      if (docTags) fd.append("tags", docTags);
      fd.append("is_restricted", String(isRestricted));
      fd.append("trigger_ai", String(triggerAi));
      return apiFetch("/documents/upload", { method: "POST", body: fd });
    },
    onSuccess: (doc) => {
      setSelectedFile(null);
      setDocName("");
      setDocTags("");
      setDocDesc("");
      setActiveDocId(doc.id);
      toast(`Uploaded '${doc.document_name}' (v1) to immutable LDMS storage.`);
      refreshAll();
    },
    onError: (e: any) => toast(e.message, "error"),
  });

  const uploadVersionMut = useMutation({
    mutationFn: async () => {
      if (!activeDocId || !newVersionFile) throw new Error("Choose a file for the new revision.");
      const fd = new FormData();
      fd.append("file", newVersionFile);
      fd.append("version_label", newVersionLabel);
      if (newVersionNotes) fd.append("notes", newVersionNotes);
      return apiFetch(`/documents/${activeDocId}/versions`, { method: "POST", body: fd });
    },
    onSuccess: (res) => {
      setNewVersionFile(null);
      setNewVersionNotes("");
      toast(`Uploaded ${res.version_label} cleanly.`);
      refreshAll();
    },
    onError: (e: any) => toast(e.message, "error"),
  });

  const reviewMut = useMutation({
    mutationFn: ({ docId, decision }: { docId: string; decision: string }) =>
      apiFetch(`/documents/${docId}/review`, {
        method: "POST",
        body: JSON.stringify({ decision, comments: reviewComment || `Marked ${decision}` }),
      }),
    onSuccess: (_, vars) => {
      setReviewComment("");
      toast(`Document marked as ${vars.decision}.`);
      refreshAll();
    },
    onError: (e: any) => toast(e.message, "error"),
  });

  const archiveDocMut = useMutation({
    mutationFn: (docId: string) => apiFetch(`/documents/${docId}`, { method: "DELETE" }),
    onSuccess: () => {
      toast("Document archived.");
      refreshAll();
    },
    onError: (e: any) => toast(e.message, "error"),
  });

  const triggerOcrMut = useMutation({
    mutationFn: (docId: string) => apiFetch(`/ai/documents/${docId}/process`, { method: "POST" }),
    onSuccess: (res) => {
      toast(`BLDI OCR completed (${res.pages} page(s), ${res.extractions} extracted field(s)).`);
      refreshAll();
    },
    onError: (e: any) => toast(e.message, "error"),
  });

  const saveOcrCorrectionMut = useMutation({
    mutationFn: () =>
      apiFetch(`/documents/${activeDocId}/pages/${editingOcrPage?.page}`, {
        method: "PATCH",
        body: JSON.stringify({ corrected_text: editingOcrPage?.text }),
      }),
    onSuccess: () => {
      setEditingOcrPage(null);
      toast("OCR text corrected & semantic search index refreshed.");
      refreshAll();
    },
    onError: (e: any) => toast(e.message, "error"),
  });

  const reviewExtractionMut = useMutation({
    mutationFn: ({ extId, decision, sync }: { extId: string; decision: string; sync: boolean }) =>
      apiFetch(`/ai/extractions/${extId}/review`, {
        method: "POST",
        body: JSON.stringify({
          decision,
          corrected_value: extractionEdits[extId],
          sync_to_case: sync,
        }),
      }),
    onSuccess: (res) => {
      toast(
        res.synced_field
          ? `Approved & synced '${res.synced_field}' into case record.`
          : `Extraction marked ${res.review_status}.`
      );
      refreshAll();
    },
    onError: (e: any) => toast(e.message, "error"),
  });

  const shareDocMut = useMutation({
    mutationFn: () =>
      apiFetch(`/documents/${activeDocId}/shares`, {
        method: "POST",
        body: JSON.stringify({
          shared_with_user_id: shareUserId || undefined,
          shared_with_email: shareEmail || undefined,
          can_download: true,
          expires_in_hours: Number(shareHours),
        }),
      }),
    onSuccess: () => {
      setShareEmail("");
      toast("Document shared securely with expiry window.");
      refreshAll();
    },
    onError: (e: any) => toast(e.message, "error"),
  });

  const addHearingMut = useMutation({
    mutationFn: () =>
      apiFetch("/hearings", {
        method: "POST",
        body: JSON.stringify({ ...hearingForm, case_id: caseId, create_prep_task: true }),
      }),
    onSuccess: () => {
      setHearingForm({ hearing_date: "", court_room: "", serial_number: "", purpose: "" });
      toast("Court date scheduled & prep task created.");
      refreshAll();
    },
    onError: (e: any) => toast(e.message, "error"),
  });

  const recordOutcomeMut = useMutation({
    mutationFn: () =>
      apiFetch(`/hearings/${outcomeHearing.id}/record-outcome`, {
        method: "POST",
        body: JSON.stringify({
          outcome_notes: outcomeNotes,
          next_date: outcomeNextDate || undefined,
        }),
      }),
    onSuccess: () => {
      setOutcomeHearing(null);
      setOutcomeNotes("");
      setOutcomeNextDate("");
      toast("Hearing outcome recorded & next court date synced.");
      refreshAll();
    },
    onError: (e: any) => toast(e.message, "error"),
  });

  const addTaskMut = useMutation({
    mutationFn: () =>
      apiFetch("/tasks", {
        method: "POST",
        body: JSON.stringify({
          case_id: caseId,
          title: taskForm.title,
          priority: taskForm.priority,
          due_date: taskForm.due_date || undefined,
          assigned_to_id: taskForm.assigned_to_id || undefined,
        }),
      }),
    onSuccess: () => {
      setTaskForm({ title: "", priority: "HIGH", due_date: "", assigned_to_id: "" });
      toast("Task assigned.");
      refreshAll();
    },
    onError: (e: any) => toast(e.message, "error"),
  });

  const updateTaskStatusMut = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      apiFetch(`/tasks/${id}`, { method: "PATCH", body: JSON.stringify({ status }) }),
    onSuccess: () => {
      toast("Task status updated.");
      refreshAll();
    },
  });

  const addCommentMut = useMutation({
    mutationFn: () =>
      apiFetch(`/tasks/${activeTaskId}/comments`, {
        method: "POST",
        body: JSON.stringify({ body: commentBody }),
      }),
    onSuccess: () => {
      setCommentBody("");
      qc.invalidateQueries({ queryKey: ["task-comments", activeTaskId] });
      toast("Comment added.");
    },
  });

  const addPartyMut = useMutation({
    mutationFn: () =>
      apiFetch(`/cases/${caseId}/parties`, {
        method: "POST",
        body: JSON.stringify(partyForm),
      }),
    onSuccess: () => {
      setPartyForm({ role: "PLAINTIFF", name: "", name_bn: "", contact_info: "", is_our_client: false });
      toast("Case party added.");
      refreshAll();
    },
    onError: (e: any) => toast(e.message, "error"),
  });

  const handleDownload = async (docId: string, versionId?: string) => {
    try {
      const q = versionId ? `?version_id=${versionId}` : "";
      const res = await apiFetch(`/documents/${docId}/download-url${q}`);
      window.open(res.download_url, "_blank", "noopener,noreferrer");
    } catch (e: any) {
      toast(e.message, "error");
    }
  };

  const handleSummarize = async (docId: string) => {
    try {
      const res = await apiFetch("/ai/summarize", {
        method: "POST",
        body: JSON.stringify({
          document_id: docId,
          compare_document_id: compareDocId || undefined,
          locale: summaryLocale,
        }),
      });
      setSummaryData(res);
      toast("Cited AI summary generated.");
    } catch (e: any) {
      toast(e.message, "error");
    }
  };

  const handleGenerateDraft = async (templateId: string) => {
    try {
      const res = await apiFetch("/ai/drafts/generate", {
        method: "POST",
        body: JSON.stringify({ case_id: caseId, template_id: templateId }),
      });
      setActiveDraft(res);
      qc.invalidateQueries({ queryKey: ["case-drafts", caseId] });
      toast("Bilingual legal draft generated.");
    } catch (e: any) {
      toast(e.message, "error");
    }
  };

  const handleSaveDraft = async () => {
    if (!activeDraft) return;
    try {
      const res = await apiFetch(`/ai/drafts/${activeDraft.id}`, {
        method: "PATCH",
        body: JSON.stringify({ draft_content: activeDraft.draft_content }),
      });
      setActiveDraft({ ...activeDraft, ...res });
      qc.invalidateQueries({ queryKey: ["case-drafts", caseId] });
      toast("Draft edits saved (awaits Lawyer approval).");
    } catch (e: any) {
      toast(e.message, "error");
    }
  };

  const handleApproveDraft = async () => {
    if (!activeDraft) return;
    try {
      const res = await apiFetch(`/ai/drafts/${activeDraft.id}/approve`, { method: "POST" });
      setActiveDraft({ ...activeDraft, approval_status: res.approval_status });
      qc.invalidateQueries({ queryKey: ["case-drafts", caseId] });
      toast("Draft approved by Advocate! DOCX export unlocked.");
    } catch (e: any) {
      toast(e.message, "error");
    }
  };

  const handleExportDocx = async () => {
    if (!activeDraft) return;
    try {
      const blob = await apiFetch<Blob>(`/ai/drafts/${activeDraft.id}/export-docx`);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Nothighor_${caseData?.case_number || "Draft"}.docx`;
      a.click();
      URL.revokeObjectURL(url);
      toast("Exported Lawyer-approved DOCX file.");
    } catch (e: any) {
      toast(e.message, "error");
    }
  };

  const lawyers = members.filter((m: any) => m.role === "LAWYER" || m.role === "ADMIN");
  const muhuris = members.filter((m: any) => m.role === "MUHURI" || m.role === "ADMIN");
  const portalClients = members.filter((m: any) => m.role === "CLIENT");

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Case Executive Header */}
        {caseData && (
          <div className="card p-5 lg:p-6 space-y-4">
            <div className="flex flex-col xl:flex-row xl:items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-lg font-bold text-chamber-900">{caseData.case_number}</span>
                  <span className="px-2.5 py-0.5 text-[11px] font-bold rounded-md bg-chamber-100 text-chamber-800">
                    {caseData.case_type}
                  </span>
                  {caseData.next_hearing_date && (
                    <span className="px-2.5 py-0.5 text-[11px] font-bold rounded-md bg-amber-50 text-amber-900 border border-amber-200">
                      Next Hearing: {caseData.next_hearing_date}
                    </span>
                  )}
                </div>
                <h1 className="text-xl font-bold text-slate-900">{caseData.title}</h1>
                {caseData.title_bn && <p className="text-xs text-slate-600">{caseData.title_bn}</p>}
                <p className="text-xs text-slate-500 pt-1">
                  Client: <strong className="text-slate-800">{caseData.client_name}</strong> · Court:{" "}
                  <strong className="text-slate-800">{caseData.court_name}</strong>
                  {caseData.opposing_party && ` · Opposing: ${caseData.opposing_party}`}
                </p>
              </div>

              {role !== "CLIENT" && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 shrink-0">
                  <div className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs">
                    <div className="text-[10px] font-semibold text-slate-500 uppercase">Status</div>
                    <select
                      value={caseData.status}
                      onChange={(e) => updateCaseMut.mutate({ status: e.target.value })}
                      className="font-bold text-slate-900 bg-transparent focus:outline-none w-full mt-0.5"
                    >
                      <option value="ACTIVE">ACTIVE</option>
                      <option value="STAYED">STAYED</option>
                      <option value="DISPOSED">DISPOSED</option>
                      <option value="CLOSED">CLOSED</option>
                    </select>
                  </div>

                  <div className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs">
                    <div className="text-[10px] font-semibold text-slate-500 uppercase">Stage</div>
                    <select
                      value={caseData.stage}
                      onChange={(e) => updateCaseMut.mutate({ stage: e.target.value })}
                      className="font-bold text-slate-900 bg-transparent focus:outline-none w-full mt-0.5"
                    >
                      <option value="FILING">FILING</option>
                      <option value="SUMMONS">SUMMONS</option>
                      <option value="WRITTEN_STATEMENT">WRITTEN STATEMENT</option>
                      <option value="EVIDENCE">EVIDENCE</option>
                      <option value="HEARING">HEARING</option>
                      <option value="BAIL_HEARING">BAIL HEARING</option>
                      <option value="ARGUMENT">ARGUMENT</option>
                      <option value="JUDGMENT">JUDGMENT</option>
                    </select>
                  </div>

                  <div className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs">
                    <div className="text-[10px] font-semibold text-slate-500 uppercase flex items-center gap-1">
                      <UserCheck className="w-3 h-3" /> Lawyer
                    </div>
                    <select
                      value={caseData.assigned_lawyer_id || ""}
                      onChange={(e) => e.target.value && updateCaseMut.mutate({ assigned_lawyer_id: e.target.value })}
                      className="font-bold text-slate-900 bg-transparent focus:outline-none w-full mt-0.5"
                    >
                      <option value="">Unassigned</option>
                      {lawyers.map((l: any) => (
                        <option key={l.user_id} value={l.user_id}>
                          {l.full_name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs">
                    <div className="text-[10px] font-semibold text-slate-500 uppercase">Muhuri</div>
                    <select
                      value={caseData.assigned_muhuri_id || ""}
                      onChange={(e) => e.target.value && updateCaseMut.mutate({ assigned_muhuri_id: e.target.value })}
                      className="font-bold text-slate-900 bg-transparent focus:outline-none w-full mt-0.5"
                    >
                      <option value="">Unassigned</option>
                      {muhuris.map((m: any) => (
                        <option key={m.user_id} value={m.user_id}>
                          {m.full_name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Workspace Navigation Tabs */}
        <div className="flex gap-1.5 border-b border-slate-200 overflow-x-auto">
          {[
            { id: "documents", label: `LDMS Vault (${docs.length})`, icon: FileText, show: true },
            { id: "hearings", label: `Hearings & Tasks (${hearings.length}/${tasks.length})`, icon: CalendarDays, show: role !== "CLIENT" },
            { id: "parties", label: `Parties (${caseData?.parties?.length || 0})`, icon: Users, show: role !== "CLIENT" },
            { id: "timeline", label: `Activity Timeline (${timeline.length})`, icon: Clock, show: true },
            { id: "ai", label: "BLDI AI & Drafter", icon: Sparkles, show: role !== "CLIENT" },
          ]
            .filter((x) => x.show)
            .map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setTab(item.id as any)}
                  className={`inline-flex items-center gap-1.5 px-4 py-3 text-xs font-bold border-b-2 whitespace-nowrap transition ${
                    tab === item.id
                      ? "border-chamber-900 text-chamber-900"
                      : "border-transparent text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <Icon className="w-4 h-4" /> {item.label}
                </button>
              );
            })}
        </div>

        {/* TAB 1: COMPLETE LDMS DOCUMENTS */}
        {tab === "documents" && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            <div className="xl:col-span-7 space-y-5">
              {role !== "CLIENT" && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    uploadMut.mutate();
                  }}
                  className="card p-5 space-y-3"
                >
                  <div className="font-bold text-sm text-slate-900 flex items-center gap-2">
                    <Upload className="w-4 h-4 text-chamber-700" /> Upload Document to LDMS Vault (PDF / JPG / PNG)
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      required
                      placeholder="Document Name (e.g. Order Sheet 15 Dec)"
                      value={docName}
                      onChange={(e) => setDocName(e.target.value)}
                      className="input-field py-2 text-xs"
                    />
                    <select
                      value={docCategory}
                      onChange={(e) => setDocCategory(e.target.value)}
                      className="input-field py-2 text-xs"
                    >
                      {categories.map((c: any) => (
                        <option key={c.code} value={c.name}>
                          {c.name} {c.name_bn ? `(${c.name_bn})` : ""}
                        </option>
                      ))}
                    </select>
                    <input
                      placeholder="Document Type (Plaint, Order, Khatian, Deed...)"
                      value={docType}
                      onChange={(e) => setDocType(e.target.value)}
                      className="input-field py-2 text-xs"
                    />
                    <input
                      placeholder="Tags (comma-separated, e.g. জমি, khatian)"
                      value={docTags}
                      onChange={(e) => setDocTags(e.target.value)}
                      className="input-field py-2 text-xs"
                    />
                  </div>
                  <input
                    placeholder="Optional description or filing notes..."
                    value={docDesc}
                    onChange={(e) => setDocDesc(e.target.value)}
                    className="input-field py-2 text-xs"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                      className="text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-chamber-100 file:text-chamber-900 hover:file:bg-chamber-200"
                    />
                    <div className="flex items-center gap-3 text-xs">
                      <label className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                        <input type="checkbox" checked={triggerAi} onChange={(e) => setTriggerAi(e.target.checked)} />
                        Auto BLDI OCR
                      </label>
                      {(role === "LAWYER" || role === "ADMIN") && (
                        <label className="inline-flex items-center gap-1.5 font-semibold text-rose-700">
                          <input type="checkbox" checked={isRestricted} onChange={(e) => setIsRestricted(e.target.checked)} />
                          Restricted
                        </label>
                      )}
                      <button type="submit" disabled={uploadMut.isPending} className="btn-primary">
                        {uploadMut.isPending ? "Uploading..." : "Upload v1"}
                      </button>
                    </div>
                  </div>
                </form>
              )}

              <div className="card divide-y divide-slate-100 overflow-hidden">
                {docs.length === 0 ? (
                  <div className="p-8 text-center text-xs text-slate-500">No documents uploaded for this case yet.</div>
                ) : (
                  docs.map((d: any) => (
                    <div
                      key={d.id}
                      onClick={() => setActiveDocId(d.id)}
                      className={`p-4 cursor-pointer transition ${
                        activeDocId === d.id ? "bg-chamber-50/90 ring-1 ring-inset ring-chamber-200" : "hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="font-bold text-sm text-slate-900 flex items-center gap-2 flex-wrap">
                            <span>{d.document_name}</span>
                            <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                              v{d.current_version_number}
                            </span>
                            {d.is_restricted && <RestrictedBadge />}
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5">
                            {d.category} · {d.document_type} · Uploaded by {d.uploaded_by_name}
                          </div>
                          <div className="flex flex-wrap gap-1.5 mt-2">
                            <ProcessingBadge status={d.processing_status} />
                            <ReviewBadge status={d.review_status} />
                            <LifecycleBadge status={d.lifecycle_status} />
                          </div>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDownload(d.id);
                          }}
                          className="btn-secondary px-2.5 py-1.5 shrink-0"
                        >
                          <Download className="w-3.5 h-3.5" /> Preview
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Right Document Inspector (All LDMS & BLDI Operations Connected) */}
            <div className="xl:col-span-5 card p-5 space-y-4 h-fit sticky top-20">
              {!activeDocDetail ? (
                <div className="py-10 text-center space-y-2">
                  <FileText className="w-8 h-8 text-slate-300 mx-auto" />
                  <div className="text-sm font-semibold text-slate-700">Document Lifecycle Inspector</div>
                  <p className="text-xs text-slate-500 max-w-xs mx-auto">
                    Select any document on the left to manage versions, Lawyer reviews, BLDI OCR &amp; extractions, client shares, summaries, and audit logs.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-bold text-sm text-chamber-900">{activeDocDetail.document_name}</h3>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        {activeDocDetail.category} · {activeDocDetail.document_type} · v{activeDocDetail.current_version_number}
                      </div>
                    </div>
                    {(role === "LAWYER" || role === "ADMIN") && (
                      <button
                        onClick={() => archiveDocMut.mutate(activeDocDetail.id)}
                        className="btn-danger px-2.5 py-1.5"
                        title="Archive Document"
                      >
                        <Archive className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {/* Inspector Sub-tabs */}
                  <div className="flex gap-1 bg-slate-100 p-1 rounded-xl text-[11px] font-bold overflow-x-auto">
                    {[
                      { id: "overview", label: "Review & AI" },
                      { id: "ocr", label: "OCR & Extract" },
                      { id: "versions", label: `Versions (${activeDocDetail.versions?.length || 0})` },
                      { id: "share", label: "Share" },
                      { id: "audit", label: "Audit" },
                    ].map((st) => (
                      <button
                        key={st.id}
                        onClick={() => setInspectorTab(st.id as any)}
                        className={`flex-1 py-1.5 px-2 rounded-lg whitespace-nowrap transition ${
                          inspectorTab === st.id ? "bg-white text-chamber-900 shadow-sm" : "text-slate-600"
                        }`}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>

                  {/* Sub-tab: Review & AI Summary / Diff */}
                  {inspectorTab === "overview" && (
                    <div className="space-y-4">
                      {(role === "LAWYER" || role === "ADMIN") && (
                        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                          <div className="text-xs font-bold text-slate-800">Advocate Verification &amp; Approval</div>
                          <input
                            value={reviewComment}
                            onChange={(e) => setReviewComment(e.target.value)}
                            placeholder="Review notes or correction instructions..."
                            className="input-field py-2 text-xs"
                          />
                          <div className="flex gap-2">
                            <button
                              onClick={() => reviewMut.mutate({ docId: activeDocDetail.id, decision: "VERIFIED" })}
                              className="btn-success flex-1"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" /> Verify &amp; Approve
                            </button>
                            <button
                              onClick={() =>
                                reviewMut.mutate({ docId: activeDocDetail.id, decision: "NEEDS_CORRECTION" })
                              }
                              className="btn-danger flex-1"
                            >
                              <XCircle className="w-3.5 h-3.5" /> Needs Correction
                            </button>
                          </div>
                        </div>
                      )}

                      {/* AI Summary & Compare */}
                      <div className="p-3.5 rounded-xl bg-indigo-50/60 border border-indigo-200/80 space-y-2.5">
                        <div className="text-xs font-bold text-indigo-950 flex items-center gap-1.5">
                          <GitCompare className="w-3.5 h-3.5 text-indigo-600" /> AI Summary &amp; Document Comparison
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <select
                            value={summaryLocale}
                            onChange={(e) => setSummaryLocale(e.target.value as any)}
                            className="px-2.5 py-1.5 text-xs bg-white border border-indigo-200 rounded-lg"
                          >
                            <option value="bn">Bangla Summary</option>
                            <option value="en">English Summary</option>
                          </select>
                          <select
                            value={compareDocId}
                            onChange={(e) => setCompareDocId(e.target.value)}
                            className="px-2.5 py-1.5 text-xs bg-white border border-indigo-200 rounded-lg"
                          >
                            <option value="">No Diff Comparison</option>
                            {docs
                              .filter((x: any) => x.id !== activeDocDetail.id)
                              .map((x: any) => (
                                <option key={x.id} value={x.id}>
                                  Compare: {x.document_name}
                                </option>
                              ))}
                          </select>
                        </div>
                        <button
                          onClick={() => handleSummarize(activeDocDetail.id)}
                          className="w-full py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5"
                        >
                          <Sparkles className="w-3.5 h-3.5" /> Generate Cited Summary
                        </button>

                        {summaryData && summaryData.document_id === activeDocDetail.id && (
                          <div className="bg-white rounded-xl p-3 border border-indigo-200 text-xs space-y-2">
                            <div className="font-bold text-indigo-950">{summaryData.document_type}</div>
                            <ul className="list-disc pl-4 space-y-1 text-slate-700">
                              {summaryData.key_points?.map((kp: string, idx: number) => (
                                <li key={idx}>{kp}</li>
                              ))}
                            </ul>
                            {summaryData.diff_highlights?.length > 0 && (
                              <pre className="p-2 rounded bg-slate-900 text-emerald-300 text-[10px] overflow-x-auto max-h-36">
                                {summaryData.diff_highlights.join("\n")}
                              </pre>
                            )}
                            <div className="text-[10px] text-amber-900 bg-amber-50 p-2 rounded border border-amber-200">
                              {summaryData.disclaimer}
                            </div>
                          </div>
                        )}
                      </div>

                      {activeDocDetail.reviews?.length > 0 && (
                        <div className="space-y-1.5">
                          <div className="text-xs font-bold text-slate-700">Review History</div>
                          {activeDocDetail.reviews.map((r: any) => (
                            <div key={r.id} className="text-xs p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                              <span className="font-bold text-slate-900">{r.decision}</span> by {r.reviewer_name}
                              {r.comments && <div className="text-slate-600 mt-0.5">{r.comments}</div>}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Sub-tab: BLDI OCR Text & Human-in-the-Loop Extractions */}
                  {inspectorTab === "ocr" && (
                    <div className="space-y-4">
                      <button
                        onClick={() => triggerOcrMut.mutate(activeDocDetail.id)}
                        disabled={triggerOcrMut.isPending}
                        className="btn-secondary w-full"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${triggerOcrMut.isPending ? "animate-spin" : ""}`} />
                        Run / Re-run BLDI Bangla+English OCR
                      </button>

                      {/* Extractions */}
                      <div className="space-y-2">
                        <div className="text-xs font-bold text-slate-800">
                          Extracted Fields (Edit &amp; Approve to Sync)
                        </div>
                        {activeDocDetail.extractions?.length === 0 ? (
                          <p className="text-xs text-slate-500">Click above to extract fields.</p>
                        ) : (
                          activeDocDetail.extractions.map((ex: any) => (
                            <div
                              key={ex.id}
                              className={`p-2.5 rounded-xl border text-xs space-y-1.5 ${
                                ex.confidence_score < 0.8
                                  ? "bg-amber-50/70 border-amber-300"
                                  : "bg-slate-50 border-slate-200"
                              }`}
                            >
                              <div className="flex justify-between">
                                <span className="font-bold text-slate-800">{ex.field_name}</span>
                                <span className="text-[10px] font-mono text-slate-500">
                                  p.{ex.page_number} · {Math.round(ex.confidence_score * 100)}%
                                </span>
                              </div>
                              <input
                                value={extractionEdits[ex.id] ?? ex.extracted_value}
                                onChange={(e) =>
                                  setExtractionEdits({ ...extractionEdits, [ex.id]: e.target.value })
                                }
                                className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                              />
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] font-bold uppercase text-slate-500">{ex.review_status}</span>
                                {ex.review_status === "PENDING" && (
                                  <div className="flex gap-2">
                                    <button
                                      onClick={() =>
                                        reviewExtractionMut.mutate({ extId: ex.id, decision: "APPROVED", sync: true })
                                      }
                                      className="text-[11px] font-bold text-emerald-700 hover:underline"
                                    >
                                      Approve &amp; Sync
                                    </button>
                                    <button
                                      onClick={() =>
                                        reviewExtractionMut.mutate({ extId: ex.id, decision: "REJECTED", sync: false })
                                      }
                                      className="text-[11px] font-bold text-rose-600 hover:underline"
                                    >
                                      Reject
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                          ))
                        )}
                      </div>

                      {/* Page OCR Text Correction */}
                      {activeDocDetail.pages?.length > 0 && (
                        <div className="space-y-2 pt-2 border-t border-slate-100">
                          <div className="text-xs font-bold text-slate-800">OCR Page Text (Human Correction)</div>
                          {activeDocDetail.pages.map((p: any) => (
                            <div key={p.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
                              <div className="flex justify-between">
                                <span className="font-semibold">
                                  Page {p.page_number} ({p.language_detected})
                                </span>
                                <button
                                  onClick={() => setEditingOcrPage({ page: p.page_number, text: p.extracted_text })}
                                  className="text-[11px] font-semibold text-chamber-700 hover:underline"
                                >
                                  Edit OCR Text
                                </button>
                              </div>
                              {editingOcrPage && editingOcrPage.page === p.page_number ? (
                                <div className="space-y-2">
                                  <textarea
                                    rows={4}
                                    value={editingOcrPage.text}
                                    onChange={(e) =>
                                      setEditingOcrPage({ page: editingOcrPage.page, text: e.target.value })
                                    }
                                    className="input-field text-xs font-mono"
                                  />
                                  <div className="flex justify-end gap-2">
                                    <button
                                      onClick={() => setEditingOcrPage(null)}
                                      className="btn-secondary py-1 px-2.5"
                                    >
                                      Cancel
                                    </button>
                                    <button
                                      onClick={() => saveOcrCorrectionMut.mutate()}
                                      className="btn-primary py-1 px-2.5"
                                    >
                                      <Save className="w-3 h-3" /> Save &amp; Re-index
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <p className="text-slate-700 whitespace-pre-wrap text-[11px] max-h-32 overflow-y-auto">
                                  {p.extracted_text}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Sub-tab: Version Control (Upload v2/v3 + History) */}
                  {inspectorTab === "versions" && (
                    <div className="space-y-4">
                      {role !== "CLIENT" && (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            uploadVersionMut.mutate();
                          }}
                          className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5"
                        >
                          <div className="text-xs font-bold text-slate-800">Upload New Revision (Keeps v1 Immutable)</div>
                          <input
                            type="file"
                            required
                            accept=".pdf,.jpg,.jpeg,.png"
                            onChange={(e) => setNewVersionFile(e.target.files?.[0] || null)}
                            className="text-xs w-full"
                          />
                          <div className="grid grid-cols-2 gap-2">
                            <input
                              value={newVersionLabel}
                              onChange={(e) => setNewVersionLabel(e.target.value)}
                              placeholder="Label (e.g. Revised)"
                              className="input-field py-1.5 text-xs"
                            />
                            <input
                              value={newVersionNotes}
                              onChange={(e) => setNewVersionNotes(e.target.value)}
                              placeholder="Change summary..."
                              className="input-field py-1.5 text-xs"
                            />
                          </div>
                          <button type="submit" disabled={uploadVersionMut.isPending} className="btn-primary w-full py-2">
                            Upload Version v{(activeDocDetail.current_version_number || 1) + 1}
                          </button>
                        </form>
                      )}
                      <div className="space-y-2">
                        {activeDocDetail.versions?.map((v: any) => (
                          <div key={v.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <div className="font-bold text-slate-900">{v.version_label}</div>
                              <div className="text-[10px] font-mono text-slate-500 truncate">
                                SHA256: {v.checksum_sha256.slice(0, 22)}...
                              </div>
                            </div>
                            <button
                              onClick={() => handleDownload(activeDocDetail.id, v.id)}
                              className="btn-secondary px-2.5 py-1"
                            >
                              <Download className="w-3 h-3" /> v{v.version_number}
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Sub-tab: Controlled Sharing */}
                  {inspectorTab === "share" && (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        shareDocMut.mutate();
                      }}
                      className="space-y-3"
                    >
                      <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                        <Share2 className="w-3.5 h-3.5 text-chamber-700" /> Share Document with Client Portal / External Party
                      </div>
                      <div>
                        <label className="label-text">Chamber Client Portal User</label>
                        <select
                          value={shareUserId}
                          onChange={(e) => setShareUserId(e.target.value)}
                          className="input-field py-2 text-xs"
                        >
                          <option value="">Select Client Portal User...</option>
                          {portalClients.map((pc: any) => (
                            <option key={pc.user_id} value={pc.user_id}>
                              {pc.full_name} ({pc.email})
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="label-text">Or Recipient Email</label>
                        <input
                          type="email"
                          value={shareEmail}
                          onChange={(e) => setShareEmail(e.target.value)}
                          placeholder="client@example.com"
                          className="input-field py-2 text-xs"
                        />
                      </div>
                      <div>
                        <label className="label-text">Expires After (Hours)</label>
                        <input
                          type="number"
                          min={1}
                          max={720}
                          value={shareHours}
                          onChange={(e) => setShareHours(Number(e.target.value))}
                          className="input-field py-2 text-xs"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={shareDocMut.isPending || (role !== "LAWYER" && role !== "ADMIN")}
                        className="btn-primary w-full"
                      >
                        Grant Controlled Expiring Access
                      </button>
                    </form>
                  )}

                  {/* Sub-tab: Document Audit Log */}
                  {inspectorTab === "audit" && (
                    <div className="space-y-2 max-h-80 overflow-y-auto">
                      {activeDocDetail.audit_logs?.map((a: any) => (
                        <div key={a.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                          <div className="font-bold text-chamber-900 flex items-center gap-1.5">
                            <History className="w-3 h-3" /> {a.action}
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            {a.actor_name} · {new Date(a.created_at).toLocaleString()}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: HEARINGS & LAWYER-MUHURI TASKS WITH COMMENTS */}
        {tab === "hearings" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Hearings */}
            <div className="card p-5 space-y-4">
              <h3 className="font-bold text-sm text-slate-900">Court Dates &amp; Post-Hearing Outcomes</h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  addHearingMut.mutate();
                }}
                className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
              >
                <input
                  type="date"
                  required
                  value={hearingForm.hearing_date}
                  onChange={(e) => setHearingForm({ ...hearingForm, hearing_date: e.target.value })}
                  className="input-field py-2 text-xs"
                />
                <input
                  placeholder="Court Room / Bench"
                  value={hearingForm.court_room}
                  onChange={(e) => setHearingForm({ ...hearingForm, court_room: e.target.value })}
                  className="input-field py-2 text-xs"
                />
                <input
                  placeholder="Serial No (e.g. SL-12)"
                  value={hearingForm.serial_number}
                  onChange={(e) => setHearingForm({ ...hearingForm, serial_number: e.target.value })}
                  className="input-field py-2 text-xs"
                />
                <input
                  required
                  placeholder="Purpose / Stage *"
                  value={hearingForm.purpose}
                  onChange={(e) => setHearingForm({ ...hearingForm, purpose: e.target.value })}
                  className="input-field py-2 text-xs"
                />
                <button type="submit" className="btn-primary sm:col-span-2">
                  <Plus className="w-3.5 h-3.5" /> Schedule Hearing &amp; Prep Task
                </button>
              </form>

              {outcomeHearing && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    recordOutcomeMut.mutate();
                  }}
                  className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 space-y-2.5"
                >
                  <div className="text-xs font-bold text-amber-950">
                    Record Outcome &amp; Next Date ({outcomeHearing.hearing_date})
                  </div>
                  <input
                    required
                    value={outcomeNotes}
                    onChange={(e) => setOutcomeNotes(e.target.value)}
                    placeholder="Judge order / hearing outcome notes..."
                    className="input-field py-2 text-xs"
                  />
                  <input
                    type="date"
                    value={outcomeNextDate}
                    onChange={(e) => setOutcomeNextDate(e.target.value)}
                    className="input-field py-2 text-xs"
                  />
                  <div className="flex justify-end gap-2">
                    <button type="button" onClick={() => setOutcomeHearing(null)} className="btn-secondary py-1.5">
                      Cancel
                    </button>
                    <button type="submit" className="btn-primary py-1.5">
                      Save Outcome &amp; Next Date
                    </button>
                  </div>
                </form>
              )}

              <div className="divide-y divide-slate-100">
                {hearings.map((h: any) => (
                  <div key={h.id} className="py-3 flex items-start justify-between gap-2 text-xs">
                    <div>
                      <div className="font-bold text-slate-900">
                        {h.hearing_date} · {h.purpose}
                      </div>
                      <div className="text-slate-500">
                        {h.court_room || "Bench TBD"} {h.serial_number ? `· ${h.serial_number}` : ""} ·{" "}
                        <span className="font-semibold text-chamber-700">{h.status}</span>
                      </div>
                      {h.outcome_notes && <div className="text-slate-700 mt-1">Outcome: {h.outcome_notes}</div>}
                    </div>
                    {h.status === "SCHEDULED" && (
                      <button onClick={() => setOutcomeHearing(h)} className="btn-secondary py-1 px-2.5 shrink-0">
                        Record Outcome
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Tasks & Comments */}
            <div className="card p-5 space-y-4">
              <h3 className="font-bold text-sm text-slate-900">Lawyer–Muhuri Shared Tasks &amp; Comments</h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  addTaskMut.mutate();
                }}
                className="space-y-2.5"
              >
                <input
                  required
                  value={taskForm.title}
                  onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                  placeholder="Task title (e.g. File certified copy requisition)"
                  className="input-field py-2 text-xs"
                />
                <div className="grid grid-cols-3 gap-2">
                  <select
                    value={taskForm.assigned_to_id}
                    onChange={(e) => setTaskForm({ ...taskForm, assigned_to_id: e.target.value })}
                    className="input-field py-2 text-xs"
                  >
                    <option value="">Assignee...</option>
                    {members
                      .filter((m: any) => m.role !== "CLIENT")
                      .map((m: any) => (
                        <option key={m.user_id} value={m.user_id}>
                          {m.full_name}
                        </option>
                      ))}
                  </select>
                  <select
                    value={taskForm.priority}
                    onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}
                    className="input-field py-2 text-xs"
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="URGENT">Urgent</option>
                  </select>
                  <input
                    type="date"
                    value={taskForm.due_date}
                    onChange={(e) => setTaskForm({ ...taskForm, due_date: e.target.value })}
                    className="input-field py-2 text-xs"
                  />
                </div>
                <button type="submit" className="btn-primary w-full">
                  <Plus className="w-3.5 h-3.5" /> Assign Task
                </button>
              </form>

              <div className="divide-y divide-slate-100">
                {tasks.map((t: any) => (
                  <div key={t.id} className="py-3 space-y-2 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <div className="font-bold text-slate-900">{t.title}</div>
                        <div className="text-slate-500">
                          {t.assigned_to_name || "Unassigned"} · {t.priority} · Due: {t.due_date || "Flexible"}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <select
                          value={t.status}
                          onChange={(e) => updateTaskStatusMut.mutate({ id: t.id, status: e.target.value })}
                          className="px-2 py-1 text-[11px] font-semibold bg-slate-100 border border-slate-200 rounded-lg"
                        >
                          <option value="TODO">TODO</option>
                          <option value="IN_PROGRESS">IN_PROGRESS</option>
                          <option value="REVIEW">REVIEW</option>
                          <option value="DONE">DONE</option>
                        </select>
                        <button
                          onClick={() => setActiveTaskId(activeTaskId === t.id ? null : t.id)}
                          className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600"
                          title="Comments"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {activeTaskId === t.id && (
                      <div className="pl-3 border-l-2 border-chamber-200 space-y-2 pt-1">
                        {taskComments.map((c: any) => (
                          <div key={c.id} className="bg-slate-50 p-2 rounded-lg">
                            <span className="font-bold text-slate-800">{c.author_name}:</span> {c.body}
                          </div>
                        ))}
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            addCommentMut.mutate();
                          }}
                          className="flex gap-1.5"
                        >
                          <input
                            required
                            value={commentBody}
                            onChange={(e) => setCommentBody(e.target.value)}
                            placeholder="Write a note to Muhuri/Advocate..."
                            className="input-field py-1.5 text-xs"
                          />
                          <button type="submit" className="btn-primary py-1.5 px-3">
                            Send
                          </button>
                        </form>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: CASE PARTIES */}
        {tab === "parties" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                addPartyMut.mutate();
              }}
              className="card p-5 space-y-3 h-fit"
            >
              <h3 className="font-bold text-sm text-slate-900">Add Case Party / Witness</h3>
              <div className="grid grid-cols-2 gap-2.5">
                <select
                  value={partyForm.role}
                  onChange={(e) => setPartyForm({ ...partyForm, role: e.target.value })}
                  className="input-field py-2 text-xs"
                >
                  <option value="PLAINTIFF">Plaintiff (বাদী)</option>
                  <option value="DEFENDANT">Defendant (বিবাদী)</option>
                  <option value="PETITIONER">Petitioner (আবেদনকারী)</option>
                  <option value="RESPONDENT">Respondent (প্রতিপক্ষ)</option>
                  <option value="WITNESS">Witness (সাক্ষী)</option>
                </select>
                <input
                  required
                  placeholder="Full Name *"
                  value={partyForm.name}
                  onChange={(e) => setPartyForm({ ...partyForm, name: e.target.value })}
                  className="input-field py-2 text-xs"
                />
                <input
                  placeholder="বাংলা নাম"
                  value={partyForm.name_bn}
                  onChange={(e) => setPartyForm({ ...partyForm, name_bn: e.target.value })}
                  className="input-field py-2 text-xs"
                />
                <input
                  placeholder="Phone / Contact"
                  value={partyForm.contact_info}
                  onChange={(e) => setPartyForm({ ...partyForm, contact_info: e.target.value })}
                  className="input-field py-2 text-xs"
                />
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={partyForm.is_our_client}
                  onChange={(e) => setPartyForm({ ...partyForm, is_our_client: e.target.checked })}
                />
                Represented by our chamber
              </label>
              <button type="submit" className="btn-primary w-full">
                Add Party to Case Record
              </button>
            </form>

            <div className="card p-5 space-y-3">
              <h3 className="font-bold text-sm text-slate-900">Registered Case Parties</h3>
              <div className="divide-y divide-slate-100">
                {caseData?.parties?.map((p: any) => (
                  <div key={p.id} className="py-3 flex items-center justify-between text-xs">
                    <div>
                      <div className="font-bold text-slate-900">
                        {p.name} {p.name_bn ? `(${p.name_bn})` : ""}
                      </div>
                      <div className="text-slate-500">{p.contact_info || "No contact info"}</div>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-md bg-chamber-100 text-chamber-900 font-bold">
                      {p.role}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: ACTIVITY TIMELINE */}
        {tab === "timeline" && (
          <div className="card p-6">
            <h3 className="font-bold text-sm text-slate-900 mb-5">Immutable Case Activity Timeline</h3>
            <div className="space-y-5 border-l-2 border-chamber-200 pl-5">
              {timeline.map((ev: any) => (
                <div key={ev.id} className="relative">
                  <span className="w-3 h-3 rounded-full bg-chamber-800 ring-4 ring-white absolute -left-[27px] top-1" />
                  <div className="text-sm font-semibold text-slate-900">{ev.summary}</div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    <span className="font-bold text-chamber-700">{ev.action}</span> · {ev.actor_name} ·{" "}
                    {new Date(ev.created_at).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: BLDI WORKFLOW ASSISTANT & LEGAL DOCUMENT GENERATOR */}
        {tab === "ai" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 card p-5 space-y-4 h-fit">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-600" /> Smart Workflow Assistant
                </h3>
                <button onClick={() => refetchWorkflow()} className="text-xs font-bold text-chamber-700 hover:underline">
                  Re-scan
                </button>
              </div>
              {workflowReport && (
                <>
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold">
                      <span>Case Readiness Score</span>
                      <span className="text-chamber-900">{workflowReport.case_completeness_score}%</span>
                    </div>
                    <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-chamber-700 to-emerald-500 rounded-full transition-all"
                        style={{ width: `${workflowReport.case_completeness_score}%` }}
                      />
                    </div>
                  </div>
                  <div className="space-y-2.5">
                    {workflowReport.alerts.map((a: any, i: number) => (
                      <div key={i} className="p-3 rounded-xl bg-amber-50/80 border border-amber-200 text-xs">
                        <div className="font-bold text-amber-950">{a.title}</div>
                        <div className="text-amber-800 mt-0.5">{a.recommendation}</div>
                      </div>
                    ))}
                  </div>
                  <p className="text-[11px] text-slate-500">{workflowReport.guardrail_note}</p>
                </>
              )}
            </div>

            <div className="lg:col-span-7 card p-5 space-y-4">
              <h3 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                <FilePlus2 className="w-4 h-4 text-indigo-600" /> Bilingual Smart Document Generator
              </h3>
              <div className="flex flex-wrap gap-2">
                {templates.map((tpl: any) => (
                  <button
                    key={tpl.id}
                    onClick={() => handleGenerateDraft(tpl.id)}
                    className="px-3.5 py-2 rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-xs font-bold text-indigo-900 transition"
                  >
                    + New Draft: {tpl.name}
                  </button>
                ))}
              </div>

              {savedDrafts.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-slate-500">Saved Case Drafts</div>
                  <div className="flex flex-wrap gap-2">
                    {savedDrafts.map((dr: any) => (
                      <button
                        key={dr.id}
                        onClick={() => setActiveDraft(dr)}
                        className={`px-3 py-1.5 rounded-lg border text-xs font-medium ${
                          activeDraft?.id === dr.id
                            ? "bg-chamber-900 text-white border-chamber-900"
                            : "bg-slate-50 text-slate-700 border-slate-200"
                        }`}
                      >
                        {dr.title} ({dr.approval_status})
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {activeDraft && (
                <div className="space-y-3 pt-3 border-t border-slate-100">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-900">{activeDraft.title}</span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-bold ${
                        activeDraft.approval_status === "APPROVED"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-amber-100 text-amber-900"
                      }`}
                    >
                      {activeDraft.approval_status}
                    </span>
                  </div>
                  {activeDraft.missing_fields?.length > 0 && (
                    <div className="text-xs text-rose-700 bg-rose-50 p-2.5 rounded-xl border border-rose-200">
                      Missing fields highlighted: <strong>{activeDraft.missing_fields.join(", ")}</strong>
                    </div>
                  )}
                  <textarea
                    rows={12}
                    value={activeDraft.draft_content}
                    onChange={(e) => setActiveDraft({ ...activeDraft, draft_content: e.target.value })}
                    className="input-field font-mono text-xs leading-relaxed"
                  />
                  <div className="flex flex-wrap gap-2">
                    <button onClick={handleSaveDraft} className="btn-secondary">
                      <Save className="w-3.5 h-3.5" /> Save Edits
                    </button>
                    {(role === "LAWYER" || role === "ADMIN") && activeDraft.approval_status !== "APPROVED" && (
                      <button onClick={handleApproveDraft} className="btn-success">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Lawyer Approve Draft
                      </button>
                    )}
                    <button
                      onClick={handleExportDocx}
                      disabled={activeDraft.approval_status !== "APPROVED"}
                      className="btn-primary"
                    >
                      <Download className="w-3.5 h-3.5" /> Export Approved DOCX
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
