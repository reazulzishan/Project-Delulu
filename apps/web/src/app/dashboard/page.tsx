"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowUpRight,
  Briefcase,
  CalendarDays,
  CheckCircle2,
  Clock,
  Download,
  FileCheck2,
  Plus,
  Sparkles,
  Users,
  XCircle,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { ProcessingBadge, ReviewBadge } from "@/components/StatusBadges";
import { useToast } from "@/components/Toast";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";

export default function DashboardPage() {
  const { user, organization, role, createChamber } = useAuth();
  const { t } = useI18n();
  const { toast } = useToast();
  const qc = useQueryClient();
  const [setupChamberName, setSetupChamberName] = useState("");
  const [setupDistrict, setSetupDistrict] = useState("Dhaka");
  const [setupBusy, setSetupBusy] = useState(false);

  const { data, isLoading, error } = useQuery({
    queryKey: ["dashboard-overview", organization?.id, role],
    queryFn: () => apiFetch("/dashboard/overview"),
    enabled: !!organization && role !== "CLIENT",
  });

  const { data: clientDocs = [] } = useQuery({
    queryKey: ["client-shared-docs"],
    queryFn: () => apiFetch("/documents"),
    enabled: role === "CLIENT",
  });

  const { data: clientCases = [] } = useQuery({
    queryKey: ["client-shared-cases"],
    queryFn: () => apiFetch("/cases"),
    enabled: role === "CLIENT",
  });

  const reviewMutation = useMutation({
    mutationFn: ({ docId, decision }: { docId: string; decision: string }) =>
      apiFetch(`/documents/${docId}/review`, {
        method: "POST",
        body: JSON.stringify({ decision, comments: `${decision} from Executive Dashboard` }),
      }),
    onSuccess: (_, vars) => {
      toast(`Document marked as ${vars.decision}.`);
      qc.invalidateQueries({ queryKey: ["dashboard-overview"] });
    },
    onError: (e: any) => toast(e.message, "error"),
  });

  const taskDoneMutation = useMutation({
    mutationFn: ({ taskId, status }: { taskId: string; status: string }) =>
      apiFetch(`/tasks/${taskId}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      }),
    onSuccess: () => {
      toast("Task status updated.");
      qc.invalidateQueries({ queryKey: ["dashboard-overview"] });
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

  if (role === "CLIENT") {
    return (
      <AppShell>
        <div className="space-y-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-chamber-700">Client Portal</span>
            <h1 className="text-2xl font-bold text-slate-900 mt-0.5">{user?.full_name}</h1>
            <p className="text-xs text-slate-500 mt-1">
              Secure, permission-scoped access to cases and documents explicitly shared by your Advocate.
            </p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card p-5 space-y-3">
              <h2 className="font-bold text-sm text-slate-900">Shared Cases ({clientCases.length})</h2>
              {clientCases.length === 0 ? (
                <p className="text-xs text-slate-500">No cases shared yet.</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {clientCases.map((c: any) => (
                    <Link key={c.id} href={`/cases/${c.id}`} className="py-3 block hover:bg-slate-50 rounded-lg px-2">
                      <div className="font-semibold text-sm text-chamber-900">{c.case_number}</div>
                      <div className="text-xs text-slate-600">{c.title}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">{c.court_name}</div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
            <div className="card p-5 space-y-3">
              <h2 className="font-bold text-sm text-slate-900">Shared Documents ({clientDocs.length})</h2>
              {clientDocs.length === 0 ? (
                <p className="text-xs text-slate-500">No documents shared with you yet.</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {clientDocs.map((d: any) => (
                    <div key={d.id} className="py-3 flex items-center justify-between gap-3">
                      <div>
                        <div className="font-semibold text-sm text-slate-900">{d.document_name}</div>
                        <div className="text-xs text-slate-500">{d.case_number} · {d.category}</div>
                      </div>
                      <button onClick={() => handleDownload(d.id)} className="btn-secondary">
                        <Download className="w-3.5 h-3.5" /> View
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Executive Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-chamber-700 bg-chamber-100/80 px-2.5 py-1 rounded-lg">
              {role === "LAWYER" ? t("lawyerMode") : role === "MUHURI" ? t("muhuriMode") : t("adminMode")}
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mt-2">
              {t("welcomeBack")}, {user?.full_name}
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Live overview of chamber cases, today&apos;s court dates, pending document reviews, and staff tasks.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/clients" className="btn-secondary">
              <Plus className="w-3.5 h-3.5" /> {t("newClient")}
            </Link>
            <Link href="/cases" className="btn-primary">
              <Plus className="w-3.5 h-3.5" /> {t("newCase")}
            </Link>
            <Link href="/ai-search" className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm transition">
              <Sparkles className="w-3.5 h-3.5" /> BLDI Search
            </Link>
          </div>
        </div>

        {user && !organization && (
          <div className="card p-6 border border-amber-200 bg-amber-50/60 space-y-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Complete Your Law Chamber Setup</h2>
              <p className="text-xs text-slate-600 mt-1">
                Your account ({user.email}) is verified, but it is not linked to an active chamber yet.
                Create your chamber below to initialize your multi-tenant workspace.
              </p>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!setupChamberName.trim()) return;
                setSetupBusy(true);
                try {
                  await createChamber(setupChamberName, setupDistrict);
                  toast("Chamber created! Loading your workspace.");
                  qc.invalidateQueries({ queryKey: ["dashboard-overview"] });
                } catch (err: unknown) {
                  toast(err instanceof Error ? err.message : "Failed to create chamber", "error");
                } finally {
                  setSetupBusy(false);
                }
              }}
              className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end"
            >
              <div>
                <label className="label-text">Chamber Name</label>
                <input
                  required
                  value={setupChamberName}
                  onChange={(e) => setSetupChamberName(e.target.value)}
                  placeholder="Akter Law Chambers"
                  className="input-field bg-white"
                />
              </div>
              <div>
                <label className="label-text">District / Bar</label>
                <input
                  value={setupDistrict}
                  onChange={(e) => setSetupDistrict(e.target.value)}
                  placeholder="Dhaka"
                  className="input-field bg-white"
                />
              </div>
              <button type="submit" disabled={setupBusy} className="btn-primary h-10 justify-center">
                {setupBusy ? "Provisioning..." : "Create Chamber"}
              </button>
            </form>
          </div>
        )}

        {isLoading && <div className="card p-6 text-sm text-slate-500">Loading live chamber metrics...</div>}
        {error && <div className="card p-6 text-sm text-rose-600">{(error as Error).message}</div>}

        {data && (
          <>
            {/* Interactive KPI Row */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
              {[
                { href: "/cases", label: t("totalCases"), value: data.kpis.total_cases, icon: Briefcase, accent: "bg-chamber-900 text-amber-300" },
                { href: "/clients", label: t("totalClients"), value: data.kpis.total_clients, icon: Users, accent: "bg-indigo-600 text-white" },
                { href: "/cause-list", label: t("todaysHearings"), value: data.kpis.todays_hearings_count, icon: CalendarDays, accent: "bg-amber-500 text-white" },
                { href: "/documents", label: t("awaitingApproval"), value: data.kpis.pending_review_docs_count, icon: FileCheck2, accent: "bg-rose-600 text-white" },
                { href: "/cases", label: t("openTasks"), value: data.kpis.open_tasks_count, icon: Clock, accent: "bg-emerald-600 text-white" },
              ].map((k) => {
                const Icon = k.icon;
                return (
                  <Link
                    key={k.label}
                    href={k.href}
                    className="card p-4 hover:border-chamber-400 hover:shadow-md transition group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-500">{k.label}</span>
                      <span className={`w-8 h-8 rounded-xl flex items-center justify-center ${k.accent}`}>
                        <Icon className="w-4 h-4" />
                      </span>
                    </div>
                    <div className="flex items-end justify-between mt-3">
                      <span className="text-3xl font-bold text-slate-900 tracking-tight">{k.value}</span>
                      <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-chamber-700 transition" />
                    </div>
                  </Link>
                );
              })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Upcoming Cause List */}
              <div className="lg:col-span-6 card overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                  <div>
                    <h2 className="font-bold text-sm text-slate-900">Upcoming Court Dates &amp; Cause List</h2>
                    <p className="text-[11px] text-slate-500">Next 14 days scheduled across chamber cases</p>
                  </div>
                  <Link href="/cause-list" className="text-xs font-semibold text-chamber-700 hover:underline">
                    Full Diary →
                  </Link>
                </div>
                <div className="divide-y divide-slate-100">
                  {data.upcoming_hearings.length === 0 ? (
                    <div className="p-6 text-xs text-slate-500">No upcoming hearings scheduled.</div>
                  ) : (
                    data.upcoming_hearings.map((h: any) => (
                      <Link
                        key={h.id}
                        href={`/cases/${h.case_id}`}
                        className="flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-slate-50/80 transition"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-sm text-chamber-900">{h.case_number}</span>
                            <span className="text-xs text-slate-600 truncate">{h.purpose}</span>
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5 truncate">
                            {h.case_title} · {h.court_name}
                          </div>
                        </div>
                        <span className="shrink-0 text-xs font-bold px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-200">
                          {h.hearing_date}
                        </span>
                      </Link>
                    ))
                  )}
                </div>
              </div>

              {/* Documents Awaiting Approval */}
              <div className="lg:col-span-6 card overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                  <div>
                    <h2 className="font-bold text-sm text-slate-900">LDMS Documents Awaiting Review</h2>
                    <p className="text-[11px] text-slate-500">Advocate sign-off queue with presigned preview</p>
                  </div>
                  <Link href="/documents" className="text-xs font-semibold text-chamber-700 hover:underline">
                    LDMS Vault →
                  </Link>
                </div>
                <div className="divide-y divide-slate-100">
                  {data.documents_awaiting_approval.length === 0 ? (
                    <div className="p-6 text-xs text-emerald-700 font-medium">
                      All chamber documents have been reviewed and verified.
                    </div>
                  ) : (
                    data.documents_awaiting_approval.map((d: any) => (
                      <div key={d.id} className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="min-w-0">
                          <Link
                            href={`/cases/${d.case_id}`}
                            className="font-semibold text-sm text-slate-900 hover:text-chamber-700 truncate block"
                          >
                            {d.document_name}
                          </Link>
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            {d.case_number} · {d.category} ({d.document_type})
                          </div>
                          <div className="flex flex-wrap gap-1.5 mt-1.5">
                            <ProcessingBadge status={d.processing_status} />
                            <ReviewBadge status={d.review_status} />
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button onClick={() => handleDownload(d.id)} className="btn-secondary px-2.5 py-1.5">
                            <Download className="w-3.5 h-3.5" />
                          </button>
                          {(role === "LAWYER" || role === "ADMIN") && (
                            <>
                              <button
                                onClick={() => reviewMutation.mutate({ docId: d.id, decision: "VERIFIED" })}
                                className="btn-success"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" /> Verify
                              </button>
                              <button
                                onClick={() => reviewMutation.mutate({ docId: d.id, decision: "NEEDS_CORRECTION" })}
                                className="btn-danger px-2.5"
                                title="Request Correction"
                              >
                                <XCircle className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Actionable Tasks */}
              <div className="lg:col-span-6 card overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-100">
                  <h2 className="font-bold text-sm text-slate-900">
                    Active Lawyer–Muhuri Tasks ({data.pending_tasks.length})
                  </h2>
                </div>
                <div className="divide-y divide-slate-100">
                  {data.pending_tasks.length === 0 ? (
                    <div className="p-6 text-xs text-slate-500">No open tasks.</div>
                  ) : (
                    data.pending_tasks.map((task: any) => (
                      <div key={task.id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <Link href={`/cases/${task.case_id}`} className="text-sm font-semibold text-slate-900 hover:underline block truncate">
                            {task.title}
                          </Link>
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            {task.case_number} · Due: {task.due_date || "Flexible"} ·{" "}
                            <span className="font-semibold text-chamber-700">{task.priority}</span>
                          </div>
                        </div>
                        <button
                          onClick={() => taskDoneMutation.mutate({ taskId: task.id, status: "DONE" })}
                          className="btn-secondary shrink-0 text-[11px]"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Mark Done
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Immutable Chamber Audit Activity */}
              <div className="lg:col-span-6 card overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-100">
                  <h2 className="font-bold text-sm text-slate-900">Live Chamber Activity Timeline</h2>
                </div>
                <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
                  {data.recent_activity.map((a: any) => (
                    <div key={a.id} className="px-5 py-3 text-xs flex items-start justify-between gap-3">
                      <div>
                        <div className="font-medium text-slate-800">{a.summary}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          <span className="font-semibold text-chamber-800">{a.action}</span> · {a.actor_name} ·{" "}
                          {new Date(a.created_at).toLocaleString()}
                        </div>
                      </div>
                      {a.case_id && (
                        <Link href={`/cases/${a.case_id}`} className="text-[11px] font-semibold text-chamber-700 hover:underline shrink-0">
                          Open
                        </Link>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}
