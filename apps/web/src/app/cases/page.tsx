"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, Calendar, Plus, Search, X } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useToast } from "@/components/Toast";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/lib/auth";

export default function CasesPage() {
  const { role } = useAuth();
  const { toast } = useToast();
  const qc = useQueryClient();

  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({
    client_id: "",
    case_number: "",
    title: "",
    title_bn: "",
    court_tier: "DISTRICT_JUDGE",
    court_name: "Joint District Judge Court, Dhaka",
    court_district: "Dhaka",
    case_type: "CIVIL",
    opposing_party: "",
    applicable_acts: "",
    assigned_lawyer_id: "",
    assigned_muhuri_id: "",
    next_hearing_date: "",
  });

  const { data: cases = [], isLoading, isError, error } = useQuery({
    queryKey: ["cases", q, statusFilter],
    queryFn: () => {
      const p = new URLSearchParams();
      if (q) p.set("q", q);
      if (statusFilter) p.set("status", statusFilter);
      return apiFetch(`/cases?${p.toString()}`);
    },
  });
  const { data: clients = [] } = useQuery({
    queryKey: ["clients"],
    queryFn: () => apiFetch("/clients"),
    enabled: role !== "CLIENT",
  });
  const { data: members = [] } = useQuery({
    queryKey: ["org-members"],
    queryFn: () => apiFetch("/organizations/members"),
    enabled: role !== "CLIENT",
  });

  const createMut = useMutation({
    mutationFn: () =>
      apiFetch("/cases", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          title_bn: form.title_bn || undefined,
          opposing_party: form.opposing_party || undefined,
          applicable_acts: form.applicable_acts || undefined,
          assigned_lawyer_id: form.assigned_lawyer_id || undefined,
          assigned_muhuri_id: form.assigned_muhuri_id || undefined,
          next_hearing_date: form.next_hearing_date || undefined,
        }),
      }),
    onSuccess: (created) => {
      toast(`Case ${created.case_number} registered.`);
      qc.invalidateQueries({ queryKey: ["cases"] });
      setShowCreate(false);
      setForm({
        client_id: "",
        case_number: "",
        title: "",
        title_bn: "",
        court_tier: "DISTRICT_JUDGE",
        court_name: "Joint District Judge Court, Dhaka",
        court_district: "Dhaka",
        case_type: "CIVIL",
        opposing_party: "",
        applicable_acts: "",
        assigned_lawyer_id: "",
        assigned_muhuri_id: "",
        next_hearing_date: "",
      });
    },
    onError: (e: any) => toast(e.message, "error"),
  });

  const lawyers = members.filter((m: any) => m.role === "LAWYER" || m.role === "ADMIN");
  const muhuris = members.filter((m: any) => m.role === "MUHURI" || m.role === "ADMIN");

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Cases Registry (মামলা রেজিস্টার)</h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Select any case to open its LDMS document vault, version control, court dates, tasks, audit timeline, and BLDI AI tools.
            </p>
          </div>
          {role !== "CLIENT" && (
            <button onClick={() => setShowCreate(!showCreate)} className="btn-primary">
              <Plus className="w-4 h-4" /> Register New Case
            </button>
          )}
        </div>

        {showCreate && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              createMut.mutate();
            }}
            className="card p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-sm text-slate-900">Register New Legal Case</h2>
              <button type="button" onClick={() => setShowCreate(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="label-text">Client *</label>
                <select
                  required
                  value={form.client_id}
                  onChange={(e) => setForm({ ...form, client_id: e.target.value })}
                  className="input-field"
                >
                  <option value="">Select Client...</option>
                  {clients.map((c: any) => (
                    <option key={c.id} value={c.id}>
                      {c.full_name} {c.full_name_bn ? `(${c.full_name_bn})` : ""}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label-text">Case Number *</label>
                <input
                  required
                  placeholder="e.g. TS-510/2026 or GR-224/2026"
                  value={form.case_number}
                  onChange={(e) => setForm({ ...form, case_number: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">Case Type</label>
                <select
                  value={form.case_type}
                  onChange={(e) => setForm({ ...form, case_type: e.target.value })}
                  className="input-field"
                >
                  <option value="CIVIL">Civil (দেওয়ানি)</option>
                  <option value="CRIMINAL">Criminal (ফৌজদারি)</option>
                  <option value="WRIT">Writ Petition (রিট)</option>
                  <option value="LAND">Land / Mutation (ভূমি)</option>
                  <option value="FAMILY">Family Court (পারিবারিক)</option>
                  <option value="CORPORATE">Corporate / Commercial</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="label-text">Case Title (English) *</label>
                <input
                  required
                  placeholder="Plaintiff vs. Defendant — Suit Description"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">মামলার শিরোনাম (বাংলা)</label>
                <input
                  placeholder="বাদী বনাম বিবাদী"
                  value={form.title_bn}
                  onChange={(e) => setForm({ ...form, title_bn: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">Court Tier</label>
                <select
                  value={form.court_tier}
                  onChange={(e) => setForm({ ...form, court_tier: e.target.value })}
                  className="input-field"
                >
                  <option value="DISTRICT_JUDGE">District &amp; Sessions Judge Court</option>
                  <option value="JOINT_DISTRICT_JUDGE">Joint District Judge Court</option>
                  <option value="CMM_COURT">Chief Metropolitan Magistrate (CMM)</option>
                  <option value="HIGH_COURT_DIVISION">High Court Division</option>
                  <option value="APPELLATE_DIVISION">Appellate Division</option>
                  <option value="LAND_SURVEY_TRIBUNAL">Land Survey Tribunal</option>
                </select>
              </div>
              <div>
                <label className="label-text">Court Name *</label>
                <input
                  required
                  value={form.court_name}
                  onChange={(e) => setForm({ ...form, court_name: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">Opposing Party</label>
                <input
                  value={form.opposing_party}
                  onChange={(e) => setForm({ ...form, opposing_party: e.target.value })}
                  placeholder="Name of opposing party"
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">Assigned Lawyer</label>
                <select
                  value={form.assigned_lawyer_id}
                  onChange={(e) => setForm({ ...form, assigned_lawyer_id: e.target.value })}
                  className="input-field"
                >
                  <option value="">Select Advocate...</option>
                  {lawyers.map((l: any) => (
                    <option key={l.user_id} value={l.user_id}>
                      {l.full_name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label-text">Assigned Muhuri</label>
                <select
                  value={form.assigned_muhuri_id}
                  onChange={(e) => setForm({ ...form, assigned_muhuri_id: e.target.value })}
                  className="input-field"
                >
                  <option value="">Select Muhuri...</option>
                  {muhuris.map((m: any) => (
                    <option key={m.user_id} value={m.user_id}>
                      {m.full_name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label-text">Next Hearing Date</label>
                <input
                  type="date"
                  value={form.next_hearing_date}
                  onChange={(e) => setForm({ ...form, next_hearing_date: e.target.value })}
                  className="input-field"
                />
              </div>
              <div className="md:col-span-3">
                <label className="label-text">Applicable Acts / Sections</label>
                <input
                  value={form.applicable_acts}
                  onChange={(e) => setForm({ ...form, applicable_acts: e.target.value })}
                  placeholder="e.g. Specific Relief Act 1877 Sec 42 / CrPC Section 498"
                  className="input-field"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowCreate(false)} className="btn-secondary">
                Cancel
              </button>
              <button type="submit" disabled={createMut.isPending} className="btn-primary">
                {createMut.isPending ? "Registering..." : "Create Case"}
              </button>
            </div>
          </form>
        )}

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search case number, Bangla/English title, court, or client..."
              className="input-field pl-10"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-field sm:w-44"
          >
            <option value="">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="STAYED">Stayed</option>
            <option value="DISPOSED">Disposed</option>
            <option value="CLOSED">Closed</option>
          </select>
        </div>

        <div className="card overflow-hidden">
          <div className="divide-y divide-slate-100">
            {isLoading ? (
              <div className="p-6 text-xs text-slate-500">Loading cases...</div>
            ) : isError ? (
              <div role="alert" className="p-6 text-xs text-rose-700">
                Unable to load cases: {error instanceof Error ? error.message : "An unexpected error occurred."}
              </div>
            ) : cases.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">No cases found matching your filters.</div>
            ) : (
              cases.map((cs: any) => (
                <Link
                  key={cs.id}
                  href={`/cases/${cs.id}`}
                  className="p-4 sm:p-5 hover:bg-slate-50/90 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-sm text-chamber-900">{cs.case_number}</span>
                      <span className="px-2 py-0.5 text-[10px] font-bold rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200">
                        {cs.status}
                      </span>
                      <span className="px-2 py-0.5 text-[10px] font-semibold rounded-md bg-slate-100 text-slate-600">
                        {cs.case_type} · {cs.stage}
                      </span>
                    </div>
                    <div className="text-sm font-semibold text-slate-900 mt-1">{cs.title}</div>
                    {cs.title_bn && <div className="text-xs text-slate-500 mt-0.5">{cs.title_bn}</div>}
                    <div className="text-xs text-slate-500 mt-1">
                      Client: <span className="text-slate-800 font-medium">{cs.client_name}</span> · {cs.court_name}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    {cs.next_hearing_date && (
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-900 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-xl">
                        <Calendar className="w-3.5 h-3.5" /> {cs.next_hearing_date}
                      </span>
                    )}
                    <ArrowRight className="w-4 h-4 text-slate-400" />
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
