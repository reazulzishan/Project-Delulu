"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarDays, CheckCircle2, Plus, X } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useToast } from "@/components/Toast";
import { apiFetch } from "@/lib/api";

export default function CauseListPage() {
  const { toast } = useToast();
  const qc = useQueryClient();

  const [bucket, setBucket] = useState("all");
  const [showAdd, setShowAdd] = useState(false);
  const [newHearing, setNewHearing] = useState({
    case_id: "",
    hearing_date: "",
    court_room: "",
    serial_number: "",
    purpose: "",
    create_prep_task: true,
  });

  const [activeHearing, setActiveHearing] = useState<any>(null);
  const [outcomeNotes, setOutcomeNotes] = useState("");
  const [nextDate, setNextDate] = useState("");

  const { data: hearings = [], isLoading, isError, error, refetch } = useQuery({
    queryKey: ["cause-list", bucket],
    queryFn: () => apiFetch(`/hearings/cause-list?bucket=${bucket}`),
  });

  const { data: cases = [] } = useQuery({
    queryKey: ["cases-for-diary"],
    queryFn: () => apiFetch("/cases"),
  });

  const addMut = useMutation({
    mutationFn: () =>
      apiFetch("/hearings", {
        method: "POST",
        body: JSON.stringify(newHearing),
      }),
    onSuccess: () => {
      toast("Court date added to Cause List & prep task created.");
      setShowAdd(false);
      setNewHearing({ case_id: "", hearing_date: "", court_room: "", serial_number: "", purpose: "", create_prep_task: true });
      qc.invalidateQueries({ queryKey: ["cause-list"] });
    },
    onError: (e: any) => toast(e.message, "error"),
  });

  const outcomeMut = useMutation({
    mutationFn: () =>
      apiFetch(`/hearings/${activeHearing.id}/record-outcome`, {
        method: "POST",
        body: JSON.stringify({
          outcome_notes: outcomeNotes,
          next_date: nextDate || undefined,
        }),
      }),
    onSuccess: () => {
      toast("Outcome saved & next hearing date scheduled.");
      setActiveHearing(null);
      setOutcomeNotes("");
      setNextDate("");
      qc.invalidateQueries({ queryKey: ["cause-list"] });
    },
    onError: (e: any) => toast(e.message, "error"),
  });

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Daily Cause List (ডেইলি ডায়রি)</h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Fast mobile-friendly court diary with 1-step post-hearing outcome &amp; next date updates.
            </p>
          </div>
          <button onClick={() => setShowAdd(!showAdd)} className="btn-primary">
            <Plus className="w-4 h-4" /> Schedule Court Date
          </button>
        </div>

        {showAdd && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              addMut.mutate();
            }}
            className="card p-5 space-y-3"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-sm text-slate-900">Add Court Date to Diary</h2>
              <button type="button" onClick={() => setShowAdd(false)} className="text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <select
                required
                value={newHearing.case_id}
                onChange={(e) => setNewHearing({ ...newHearing, case_id: e.target.value })}
                className="input-field py-2 text-xs"
              >
                <option value="">Select Case *</option>
                {cases.map((c: any) => (
                  <option key={c.id} value={c.id}>
                    {c.case_number} — {c.title}
                  </option>
                ))}
              </select>
              <input
                type="date"
                required
                value={newHearing.hearing_date}
                onChange={(e) => setNewHearing({ ...newHearing, hearing_date: e.target.value })}
                className="input-field py-2 text-xs"
              />
              <input
                required
                placeholder="Purpose / Stage *"
                value={newHearing.purpose}
                onChange={(e) => setNewHearing({ ...newHearing, purpose: e.target.value })}
                className="input-field py-2 text-xs"
              />
              <input
                placeholder="Court Room / Bench"
                value={newHearing.court_room}
                onChange={(e) => setNewHearing({ ...newHearing, court_room: e.target.value })}
                className="input-field py-2 text-xs"
              />
              <input
                placeholder="Cause List Serial No (e.g. SL-14)"
                value={newHearing.serial_number}
                onChange={(e) => setNewHearing({ ...newHearing, serial_number: e.target.value })}
                className="input-field py-2 text-xs"
              />
              <button type="submit" disabled={addMut.isPending} className="btn-primary">
                Save Court Date
              </button>
            </div>
          </form>
        )}

        <div className="flex flex-wrap gap-2">
          {[
            { id: "today", label: "Today (আজ)" },
            { id: "tomorrow", label: "Tomorrow (আগামীকাল)" },
            { id: "this_week", label: "This Week" },
            { id: "overdue", label: "Overdue" },
            { id: "all", label: "All Hearings" },
          ].map((b) => (
            <button
              key={b.id}
              onClick={() => setBucket(b.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold border transition ${
                bucket === b.id
                  ? "bg-chamber-900 text-white border-chamber-900 shadow-sm"
                  : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
              }`}
            >
              {b.label}
            </button>
          ))}
        </div>

        {activeHearing && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              outcomeMut.mutate();
            }}
            className="card p-5 bg-amber-50/70 border-amber-200 space-y-3"
          >
            <div className="font-bold text-sm text-amber-950">
              Post-Hearing Entry — {activeHearing.case_number} ({activeHearing.hearing_date})
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input
                required
                value={outcomeNotes}
                onChange={(e) => setOutcomeNotes(e.target.value)}
                placeholder="Court order / outcome summary..."
                className="md:col-span-2 input-field py-2 text-xs"
              />
              <input
                type="date"
                value={nextDate}
                onChange={(e) => setNextDate(e.target.value)}
                className="input-field py-2 text-xs"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setActiveHearing(null)} className="btn-secondary">
                Cancel
              </button>
              <button type="submit" disabled={outcomeMut.isPending} className="btn-primary">
                Save Outcome &amp; Next Date
              </button>
            </div>
          </form>
        )}

        <div className="card divide-y divide-slate-100 overflow-hidden">
          {isLoading ? (
            <div className="p-6 text-xs text-slate-500">Loading cause list...</div>
          ) : isError ? (
            <div className="p-6 text-xs text-rose-600 flex items-center justify-between gap-3">
              <span>Failed to load hearings: {error instanceof Error ? error.message : "Query error"}</span>
              <button type="button" onClick={() => refetch()} className="btn-secondary py-1 px-3">
                Retry
              </button>
            </div>
          ) : hearings.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">No hearings found in this bucket.</div>
          ) : (
            hearings.map((h: any) => (
              <div key={h.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-chamber-100 text-chamber-900 font-bold text-xs">
                      <CalendarDays className="w-3.5 h-3.5" /> {h.hearing_date}
                    </span>
                    <Link href={`/cases/${h.case_id}`} className="font-bold text-sm text-slate-900 hover:underline">
                      {h.case_number}
                    </Link>
                    {h.serial_number && (
                      <span className="text-[11px] font-mono bg-slate-100 px-2 py-0.5 rounded">{h.serial_number}</span>
                    )}
                    <span className="text-[11px] font-bold text-emerald-700">{h.status}</span>
                  </div>
                  <div className="text-xs text-slate-700 mt-1">
                    {h.case_title} · <strong>{h.purpose}</strong>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    {h.court_name} {h.court_room ? `(${h.court_room})` : ""} · Client: {h.client_name}
                  </div>
                  {h.outcome_notes && (
                    <div className="text-xs text-slate-600 mt-1 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-100">
                      Outcome: {h.outcome_notes}
                    </div>
                  )}
                </div>
                {h.status === "SCHEDULED" && (
                  <button onClick={() => setActiveHearing(h)} className="btn-primary shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Record Outcome
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </AppShell>
  );
}
