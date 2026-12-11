"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Briefcase,
  Mail,
  MapPin,
  MessageSquarePlus,
  Pencil,
  Phone,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useToast } from "@/components/Toast";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/lib/auth";

export default function ClientsPage() {
  const { role } = useAuth();
  const { toast } = useToast();
  const qc = useQueryClient();

  const [q, setQ] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [editingClient, setEditingClient] = useState<any>(null);
  const [commForm, setCommForm] = useState({ channel: "PHONE", summary: "" });

  const emptyForm = {
    full_name: "",
    full_name_bn: "",
    phone: "",
    email: "",
    nid_number: "",
    address: "",
    notes: "",
    client_type: "INDIVIDUAL",
  };
  const [form, setForm] = useState(emptyForm);

  const { data: clients = [], isLoading, isError, error, refetch } = useQuery({
    queryKey: ["clients", q],
    queryFn: () => apiFetch(`/clients${q ? `?q=${encodeURIComponent(q)}` : ""}`),
  });

  const { data: clientDetail } = useQuery({
    queryKey: ["client-detail", selectedClientId],
    queryFn: () => apiFetch(`/clients/${selectedClientId}`),
    enabled: !!selectedClientId,
  });

  const saveClientMut = useMutation({
    mutationFn: () => {
      const payload = {
        ...form,
        email: form.email || undefined,
        full_name_bn: form.full_name_bn || undefined,
        nid_number: form.nid_number || undefined,
        address: form.address || undefined,
        notes: form.notes || undefined,
      };
      if (editingClient) {
        return apiFetch(`/clients/${editingClient.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      }
      return apiFetch("/clients", { method: "POST", body: JSON.stringify(payload) });
    },
    onSuccess: () => {
      toast(editingClient ? "Client profile updated." : "Client registered successfully.");
      qc.invalidateQueries({ queryKey: ["clients"] });
      if (selectedClientId) qc.invalidateQueries({ queryKey: ["client-detail", selectedClientId] });
      setShowCreate(false);
      setEditingClient(null);
      setForm(emptyForm);
    },
    onError: (e: any) => toast(e.message, "error"),
  });

  const deleteClientMut = useMutation({
    mutationFn: (id: string) => apiFetch(`/clients/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      toast("Client archived.");
      setSelectedClientId(null);
      qc.invalidateQueries({ queryKey: ["clients"] });
    },
    onError: (e: any) => toast(e.message, "error"),
  });

  const addCommMut = useMutation({
    mutationFn: () =>
      apiFetch(`/clients/${selectedClientId}/communications`, {
        method: "POST",
        body: JSON.stringify(commForm),
      }),
    onSuccess: () => {
      toast("Communication logged.");
      setCommForm({ channel: "PHONE", summary: "" });
      qc.invalidateQueries({ queryKey: ["client-detail", selectedClientId] });
    },
    onError: (e: any) => toast(e.message, "error"),
  });

  const openEdit = (c: any) => {
    setEditingClient(c);
    setForm({
      full_name: c.full_name || "",
      full_name_bn: c.full_name_bn || "",
      phone: c.phone || "",
      email: c.email || "",
      nid_number: c.nid_number || "",
      address: c.address || "",
      notes: c.notes || "",
      client_type: c.client_type || "INDIVIDUAL",
    });
    setShowCreate(true);
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Clients (মক্কেল ব্যবস্থাপনা)</h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Click any client to view linked cases, NID/contact details, and log phone/WhatsApp/chamber communications.
            </p>
          </div>
          <button
            onClick={() => {
              setEditingClient(null);
              setForm(emptyForm);
              setShowCreate(!showCreate);
            }}
            className="btn-primary"
          >
            <Plus className="w-4 h-4" /> Register Client
          </button>
        </div>

        {showCreate && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              saveClientMut.mutate();
            }}
            className="card p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-sm text-slate-900">
                {editingClient ? `Edit Client — ${editingClient.full_name}` : "Register New Client"}
              </h2>
              <button type="button" onClick={() => setShowCreate(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="label-text">Full Name (English) *</label>
                <input
                  required
                  value={form.full_name}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                  placeholder="Md. Shahidul Islam"
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">পূর্ণ নাম (বাংলা)</label>
                <input
                  value={form.full_name_bn}
                  onChange={(e) => setForm({ ...form, full_name_bn: e.target.value })}
                  placeholder="মোঃ শহিদুল ইসলাম"
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">Client Type</label>
                <select
                  value={form.client_type}
                  onChange={(e) => setForm({ ...form, client_type: e.target.value })}
                  className="input-field"
                >
                  <option value="INDIVIDUAL">Individual</option>
                  <option value="CORPORATE">Corporate / Company</option>
                  <option value="GOVERNMENT">Government Body</option>
                </select>
              </div>
              <div>
                <label className="label-text">Phone Number</label>
                <input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+88017..."
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">Email</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="client@example.com"
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">NID Number</label>
                <input
                  value={form.nid_number}
                  onChange={(e) => setForm({ ...form, nid_number: e.target.value })}
                  placeholder="10 or 17 digit NID"
                  className="input-field"
                />
              </div>
              <div className="md:col-span-2">
                <label className="label-text">Address</label>
                <input
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder="House, Road, Thana, District"
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">Internal Notes</label>
                <input
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Referred by / retainer notes"
                  className="input-field"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowCreate(false)} className="btn-secondary">
                Cancel
              </button>
              <button type="submit" disabled={saveClientMut.isPending} className="btn-primary">
                {saveClientMut.isPending ? "Saving..." : editingClient ? "Update Client" : "Save Client"}
              </button>
            </div>
          </form>
        )}

        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by Bangla/English name, phone, or NID..."
            className="input-field pl-10"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Client List */}
          <div className={`${selectedClientId ? "lg:col-span-7" : "lg:col-span-12"} card overflow-hidden`}>
            <div className="divide-y divide-slate-100">
              {isLoading ? (
                <div className="p-6 text-xs text-slate-500">Loading clients...</div>
              ) : isError ? (
                <div className="p-6 text-xs text-rose-600 flex items-center justify-between gap-3">
                  <span>Failed to load clients: {error instanceof Error ? error.message : "Query error"}</span>
                  <button type="button" onClick={() => refetch()} className="btn-secondary py-1 px-3">
                    Retry
                  </button>
                </div>
              ) : clients.length === 0 ? (
                <div className="p-6 text-xs text-slate-500">No clients match your search.</div>
              ) : (
                clients.map((c: any) => (
                  <div
                    key={c.id}
                    onClick={() => setSelectedClientId(c.id)}
                    className={`p-4 flex items-center justify-between gap-4 cursor-pointer transition ${
                      selectedClientId === c.id ? "bg-chamber-50/80" : "hover:bg-slate-50"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-slate-900">{c.full_name}</span>
                        {c.full_name_bn && <span className="text-xs text-slate-500">({c.full_name_bn})</span>}
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                          {c.client_type}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-3 text-xs text-slate-500 mt-1">
                        {c.phone && (
                          <span className="inline-flex items-center gap-1">
                            <Phone className="w-3 h-3" /> {c.phone}
                          </span>
                        )}
                        {c.email && (
                          <span className="inline-flex items-center gap-1">
                            <Mail className="w-3 h-3" /> {c.email}
                          </span>
                        )}
                        {c.address && (
                          <span className="inline-flex items-center gap-1 truncate">
                            <MapPin className="w-3 h-3" /> {c.address}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          openEdit(c);
                        }}
                        className="p-2 rounded-lg border border-slate-200 hover:bg-white text-slate-600"
                        title="Edit client"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      {(role === "ADMIN" || role === "LAWYER") && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteClientMut.mutate(c.id);
                          }}
                          className="p-2 rounded-lg border border-rose-200 hover:bg-rose-50 text-rose-600"
                          title="Delete client"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Client Detail + Linked Cases + Communication History */}
          {selectedClientId && clientDetail && (
            <div className="lg:col-span-5 card p-5 space-y-5 h-fit sticky top-20">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-lg font-bold text-chamber-900">{clientDetail.full_name}</h2>
                  {clientDetail.full_name_bn && (
                    <div className="text-xs text-slate-600">{clientDetail.full_name_bn}</div>
                  )}
                  <div className="text-xs text-slate-500 mt-1">
                    NID: <span className="font-mono">{clientDetail.nid_number || "Not recorded"}</span>
                  </div>
                </div>
                <button onClick={() => setSelectedClientId(null)} className="text-slate-400 hover:text-slate-700">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5 text-chamber-700" /> Linked Cases (
                  {clientDetail.linked_cases?.length || 0})
                </div>
                {clientDetail.linked_cases?.length === 0 ? (
                  <p className="text-xs text-slate-500">No cases registered for this client yet.</p>
                ) : (
                  <div className="space-y-1.5">
                    {clientDetail.linked_cases.map((cs: any) => (
                      <Link
                        key={cs.id}
                        href={`/cases/${cs.id}`}
                        className="block p-2.5 rounded-xl border border-slate-200 hover:border-chamber-500 bg-slate-50/70 text-xs transition"
                      >
                        <div className="font-bold text-chamber-900">{cs.case_number} · {cs.status}</div>
                        <div className="text-slate-700 truncate">{cs.title}</div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-3 pt-3 border-t border-slate-100">
                <div className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <MessageSquarePlus className="w-3.5 h-3.5 text-chamber-700" /> Communication History
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    addCommMut.mutate();
                  }}
                  className="space-y-2"
                >
                  <div className="flex gap-2">
                    <select
                      value={commForm.channel}
                      onChange={(e) => setCommForm({ ...commForm, channel: e.target.value })}
                      className="px-2.5 py-2 text-xs border border-slate-200 rounded-xl bg-white"
                    >
                      <option value="PHONE">Phone</option>
                      <option value="WHATSAPP">WhatsApp</option>
                      <option value="IN_PERSON">In-Person</option>
                      <option value="EMAIL">Email</option>
                      <option value="SMS">SMS</option>
                    </select>
                    <input
                      required
                      value={commForm.summary}
                      onChange={(e) => setCommForm({ ...commForm, summary: e.target.value })}
                      placeholder="Log call or client update..."
                      className="flex-1 px-3 py-2 text-xs border border-slate-200 rounded-xl"
                    />
                  </div>
                  <button type="submit" disabled={addCommMut.isPending} className="btn-primary w-full py-2">
                    Log Communication
                  </button>
                </form>

                <div className="space-y-2 max-h-56 overflow-y-auto">
                  {clientDetail.communications?.length === 0 ? (
                    <p className="text-xs text-slate-400">No communications logged yet.</p>
                  ) : (
                    clientDetail.communications.map((cm: any) => (
                      <div key={cm.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs">
                        <div className="flex justify-between text-[10px] font-bold text-chamber-700">
                          <span>{cm.channel}</span>
                          <span className="text-slate-400 font-normal">
                            {new Date(cm.communicated_at).toLocaleString()}
                          </span>
                        </div>
                        <div className="text-slate-800 mt-1">{cm.summary}</div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
