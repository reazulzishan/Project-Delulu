"use client";

import React, { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Activity,
  Building2,
  CreditCard,
  FolderPlus,
  MessageSquareHeart,
  Receipt,
  UserPlus,
  Users,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useToast } from "@/components/Toast";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/lib/auth";

export default function SettingsBillingPage() {
  const { role } = useAuth();
  const { toast } = useToast();
  const qc = useQueryClient();

  const [provider, setProvider] = useState("sslcommerz");
  const [orgForm, setOrgForm] = useState({ name: "", name_bn: "", bar_association: "", district: "" });
  const [inviteForm, setInviteForm] = useState({ email: "", phone: "", role: "MUHURI" });
  const [lastInviteToken, setLastInviteToken] = useState<string | null>(null);
  const [catForm, setCatForm] = useState({ code: "", name: "", name_bn: "", subtypes: "" });
  const [fbForm, setFbForm] = useState({ category: "UX", rating: 5, message: "" });

  const { data: org } = useQuery({
    queryKey: ["current-org"],
    queryFn: () => apiFetch("/organizations/current"),
  });

  useEffect(() => {
    if (org) {
      setOrgForm({
        name: org.name || "",
        name_bn: org.name_bn || "",
        bar_association: org.bar_association || "",
        district: org.district || "",
      });
    }
  }, [org]);

  const { data: members = [] } = useQuery({
    queryKey: ["org-members"],
    queryFn: () => apiFetch("/organizations/members"),
  });
  const { data: categories = [] } = useQuery({
    queryKey: ["doc-categories"],
    queryFn: () => apiFetch("/documents/categories"),
  });
  const { data: plans = [] } = useQuery({
    queryKey: ["billing-plans"],
    queryFn: () => apiFetch("/billing/plans"),
  });
  const { data: sub } = useQuery({
    queryKey: ["billing-sub"],
    queryFn: () => apiFetch("/billing/subscription"),
  });
  const { data: invoices = [] } = useQuery({
    queryKey: ["billing-invoices"],
    queryFn: () => apiFetch("/billing/invoices"),
    enabled: role === "ADMIN" || role === "LAWYER",
  });
  const { data: telemetry } = useQuery({
    queryKey: ["pilot-telemetry"],
    queryFn: () => apiFetch("/billing/telemetry/summary"),
    enabled: role === "ADMIN" || role === "LAWYER",
  });

  const updateOrgMut = useMutation({
    mutationFn: () =>
      apiFetch("/organizations/current", { method: "PATCH", body: JSON.stringify(orgForm) }),
    onSuccess: () => {
      toast("Chamber profile updated.");
      qc.invalidateQueries({ queryKey: ["current-org"] });
    },
    onError: (e: any) => toast(e.message, "error"),
  });

  const inviteMut = useMutation({
    mutationFn: () =>
      apiFetch("/organizations/invitations", {
        method: "POST",
        body: JSON.stringify({
          email: inviteForm.email,
          phone: inviteForm.phone || undefined,
          role: inviteForm.role,
        }),
      }),
    onSuccess: (res) => {
      setLastInviteToken(res.invite_token);
      setInviteForm({ email: "", phone: "", role: "MUHURI" });
      toast(`Invitation generated for ${res.email} (${res.role}).`);
    },
    onError: (e: any) => toast(e.message, "error"),
  });

  const roleMut = useMutation({
    mutationFn: ({ membershipId, newRole }: { membershipId: string; newRole: string }) =>
      apiFetch(`/organizations/members/${membershipId}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role: newRole }),
      }),
    onSuccess: () => {
      toast("Member RBAC role updated.");
      qc.invalidateQueries({ queryKey: ["org-members"] });
    },
    onError: (e: any) => toast(e.message, "error"),
  });

  const addCategoryMut = useMutation({
    mutationFn: () =>
      apiFetch("/documents/categories", {
        method: "POST",
        body: JSON.stringify({
          code: catForm.code,
          name: catForm.name,
          name_bn: catForm.name_bn || undefined,
          subtypes: catForm.subtypes.split(",").map((s) => s.trim()).filter(Boolean),
        }),
      }),
    onSuccess: () => {
      toast("Custom LDMS category added.");
      setCatForm({ code: "", name: "", name_bn: "", subtypes: "" });
      qc.invalidateQueries({ queryKey: ["doc-categories"] });
    },
    onError: (e: any) => toast(e.message, "error"),
  });

  const upgradeMut = useMutation({
    mutationFn: (plan_code: string) =>
      apiFetch("/billing/subscription/upgrade", {
        method: "POST",
        body: JSON.stringify({ plan_code, payment_provider: provider, ai_addon_credits: 100 }),
      }),
    onSuccess: (res) => {
      toast(`Upgraded to ${res.plan_code} via ${res.payment_provider.toUpperCase()} (Invoice ${res.invoice_number}).`);
      qc.invalidateQueries({ queryKey: ["billing-sub"] });
      qc.invalidateQueries({ queryKey: ["billing-invoices"] });
    },
    onError: (e: any) => toast(e.message, "error"),
  });

  const feedbackMut = useMutation({
    mutationFn: () =>
      apiFetch("/billing/feedback", {
        method: "POST",
        body: JSON.stringify({ ...fbForm, page_url: "/settings" }),
      }),
    onSuccess: () => {
      toast("Pilot feedback recorded. Thank you!");
      setFbForm({ category: "UX", rating: 5, message: "" });
    },
    onError: (e: any) => toast(e.message, "error"),
  });

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Chamber Administration, Billing &amp; Telemetry</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Configure chamber identity, invite staff with RBAC, customize LDMS categories, manage SaaS billing, and monitor pilot metrics.
          </p>
        </div>

        {/* Pilot Telemetry */}
        {telemetry && (
          <div className="card p-5 space-y-3">
            <h2 className="font-bold text-sm text-slate-900 flex items-center gap-2">
              <Activity className="w-4 h-4 text-chamber-700" /> Phase 4 Pilot Telemetry
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-slate-500 font-medium">Task Completion Rate</div>
                <div className="text-2xl font-bold text-slate-900 mt-1">{telemetry.task_completion_rate_pct}%</div>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-slate-500 font-medium">AI Extraction Approval Rate</div>
                <div className="text-2xl font-bold text-slate-900 mt-1">{telemetry.ai_extraction_approval_rate_pct}%</div>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-slate-500 font-medium">Avg Document Retrieval Time</div>
                <div className="text-2xl font-bold text-slate-900 mt-1">{telemetry.avg_document_retrieval_ms} ms</div>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Chamber Profile */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateOrgMut.mutate();
            }}
            className="card p-5 space-y-3"
          >
            <h2 className="font-bold text-sm text-slate-900 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-chamber-700" /> Chamber Profile
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="label-text">Chamber Name (EN)</label>
                <input
                  value={orgForm.name}
                  onChange={(e) => setOrgForm({ ...orgForm, name: e.target.value })}
                  disabled={role !== "ADMIN"}
                  className="input-field py-2 text-xs"
                />
              </div>
              <div>
                <label className="label-text">চেম্বারের নাম (বাংলা)</label>
                <input
                  value={orgForm.name_bn}
                  onChange={(e) => setOrgForm({ ...orgForm, name_bn: e.target.value })}
                  disabled={role !== "ADMIN"}
                  className="input-field py-2 text-xs"
                />
              </div>
              <div>
                <label className="label-text">Bar Association</label>
                <input
                  value={orgForm.bar_association}
                  onChange={(e) => setOrgForm({ ...orgForm, bar_association: e.target.value })}
                  disabled={role !== "ADMIN"}
                  className="input-field py-2 text-xs"
                />
              </div>
              <div>
                <label className="label-text">District</label>
                <input
                  value={orgForm.district}
                  onChange={(e) => setOrgForm({ ...orgForm, district: e.target.value })}
                  disabled={role !== "ADMIN"}
                  className="input-field py-2 text-xs"
                />
              </div>
            </div>
            {role === "ADMIN" && (
              <button type="submit" disabled={updateOrgMut.isPending} className="btn-primary">
                Save Chamber Profile
              </button>
            )}
          </form>

          {/* Invite Team Member */}
          <div className="card p-5 space-y-3">
            <h2 className="font-bold text-sm text-slate-900 flex items-center gap-2">
              <UserPlus className="w-4 h-4 text-chamber-700" /> Invite Advocate, Muhuri or Client
            </h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                inviteMut.mutate();
              }}
              className="grid grid-cols-1 sm:grid-cols-3 gap-2.5"
            >
              <input
                type="email"
                required
                placeholder="Email address *"
                value={inviteForm.email}
                onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })}
                disabled={role !== "ADMIN"}
                className="input-field py-2 text-xs sm:col-span-2"
              />
              <select
                value={inviteForm.role}
                onChange={(e) => setInviteForm({ ...inviteForm, role: e.target.value })}
                disabled={role !== "ADMIN"}
                className="input-field py-2 text-xs"
              >
                <option value="MUHURI">MUHURI</option>
                <option value="LAWYER">LAWYER</option>
                <option value="ADMIN">ADMIN</option>
                <option value="CLIENT">CLIENT</option>
              </select>
              <button type="submit" disabled={role !== "ADMIN" || inviteMut.isPending} className="btn-primary sm:col-span-3">
                Generate Invitation Token
              </button>
            </form>
            {lastInviteToken && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs">
                <div className="font-bold text-emerald-900">Share this token with your staff member (/login → Join Invite):</div>
                <code className="block mt-1 font-mono text-[11px] break-all bg-white p-2 rounded border border-emerald-200">
                  {lastInviteToken}
                </code>
              </div>
            )}
          </div>
        </div>

        {/* Team Members & Live RBAC Role Control */}
        <div className="card p-5 space-y-3">
          <h2 className="font-bold text-sm text-slate-900 flex items-center gap-2">
            <Users className="w-4 h-4 text-chamber-700" /> Chamber Staff &amp; RBAC Roles ({members.length})
          </h2>
          <div className="divide-y divide-slate-100">
            {members.map((m: any) => (
              <div key={m.membership_id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div>
                  <div className="font-bold text-slate-900">{m.full_name}</div>
                  <div className="text-slate-500">
                    {m.email} {m.title ? `· ${m.title}` : ""}
                  </div>
                </div>
                {role === "ADMIN" ? (
                  <select
                    value={m.role}
                    onChange={(e) => roleMut.mutate({ membershipId: m.membership_id, newRole: e.target.value })}
                    className="px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200 font-bold text-slate-800"
                  >
                    <option value="ADMIN">ADMIN</option>
                    <option value="LAWYER">LAWYER</option>
                    <option value="MUHURI">MUHURI</option>
                    <option value="CLIENT">CLIENT</option>
                  </select>
                ) : (
                  <span className="px-2.5 py-1 rounded-lg bg-slate-100 font-bold text-slate-700">{m.role}</span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Subscription, Plans & Real Invoices */}
        <div className="card p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h2 className="font-bold text-sm text-slate-900 flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-chamber-700" /> SaaS Plans &amp; Usage Quotas
            </h2>
            <select
              value={provider}
              onChange={(e) => setProvider(e.target.value)}
              className="px-3 py-1.5 text-xs border border-slate-200 rounded-xl bg-white font-semibold"
            >
              <option value="sslcommerz">SSLCommerz (BDT)</option>
              <option value="bkash">bKash Payment</option>
              <option value="stripe">Stripe International</option>
            </select>
          </div>

          {sub && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-chamber-50 border border-chamber-100">
                <div className="text-slate-500">Current Tier</div>
                <div className="font-bold text-chamber-900 text-sm mt-0.5">{sub.subscription.plan_name}</div>
              </div>
              <div className="p-3 rounded-xl bg-chamber-50 border border-chamber-100">
                <div className="text-slate-500">Active Seats</div>
                <div className="font-bold text-chamber-900 text-sm mt-0.5">
                  {sub.usage.active_seats} / {sub.quotas.max_seats}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-chamber-50 border border-chamber-100">
                <div className="text-slate-500">LDMS Storage / OCR Quota</div>
                <div className="font-bold text-chamber-900 text-sm mt-0.5">
                  {sub.usage.storage_mb_used} MB / {sub.quotas.max_storage_mb} MB · {sub.quotas.monthly_ocr_pages} OCR pgs
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {plans.map((p: any) => (
              <div key={p.id} className="rounded-2xl border border-slate-200 p-4 flex flex-col justify-between gap-4">
                <div>
                  <div className="font-bold text-sm text-chamber-900">{p.name}</div>
                  <div className="text-2xl font-bold text-slate-900 mt-1">
                    ৳{p.price_bdt_monthly}
                    <span className="text-xs font-normal text-slate-500"> /month</span>
                  </div>
                  <ul className="text-xs text-slate-600 mt-3 space-y-1.5">
                    <li>• Up to {p.max_seats} chamber seats</li>
                    <li>• {p.max_storage_mb} MB encrypted LDMS storage</li>
                    <li>• {p.monthly_ocr_pages} BLDI OCR pages/mo</li>
                  </ul>
                </div>
                {role === "ADMIN" && (
                  <button
                    onClick={() => upgradeMut.mutate(p.code)}
                    disabled={upgradeMut.isPending}
                    className="btn-primary w-full"
                  >
                    Switch to {p.code}
                  </button>
                )}
              </div>
            ))}
          </div>

          {invoices.length > 0 && (
            <div className="pt-3 border-t border-slate-100 space-y-2">
              <div className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <Receipt className="w-3.5 h-3.5" /> Invoice History
              </div>
              <div className="divide-y divide-slate-100">
                {invoices.map((inv: any) => (
                  <div key={inv.id} className="py-2 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-mono font-bold text-slate-900">{inv.invoice_number}</span> ·{" "}
                      <span className="text-slate-500">{inv.gateway_reference}</span>
                    </div>
                    <div className="font-bold text-emerald-700">
                      ৳{inv.amount_bdt} ({inv.status})
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Custom LDMS Categories & Pilot Feedback */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card p-5 space-y-3">
            <h2 className="font-bold text-sm text-slate-900 flex items-center gap-2">
              <FolderPlus className="w-4 h-4 text-chamber-700" /> Configurable LDMS Categories ({categories.length})
            </h2>
            {(role === "ADMIN" || role === "LAWYER") && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  addCategoryMut.mutate();
                }}
                className="grid grid-cols-2 gap-2"
              >
                <input
                  required
                  placeholder="Code (e.g. TAX_DOCS)"
                  value={catForm.code}
                  onChange={(e) => setCatForm({ ...catForm, code: e.target.value })}
                  className="input-field py-2 text-xs"
                />
                <input
                  required
                  placeholder="Name (e.g. Tax & VAT)"
                  value={catForm.name}
                  onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                  className="input-field py-2 text-xs"
                />
                <input
                  placeholder="বাংলা নাম"
                  value={catForm.name_bn}
                  onChange={(e) => setCatForm({ ...catForm, name_bn: e.target.value })}
                  className="input-field py-2 text-xs"
                />
                <input
                  placeholder="Subtypes (comma-separated)"
                  value={catForm.subtypes}
                  onChange={(e) => setCatForm({ ...catForm, subtypes: e.target.value })}
                  className="input-field py-2 text-xs"
                />
                <button type="submit" className="btn-primary col-span-2">
                  Add Custom Category
                </button>
              </form>
            )}
            <div className="flex flex-wrap gap-1.5">
              {categories.map((c: any) => (
                <span key={c.id} className="px-2.5 py-1 rounded-lg bg-slate-100 text-[11px] font-medium text-slate-700">
                  {c.name} {c.name_bn ? `(${c.name_bn})` : ""}
                </span>
              ))}
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              feedbackMut.mutate();
            }}
            className="card p-5 space-y-3"
          >
            <h2 className="font-bold text-sm text-slate-900 flex items-center gap-2">
              <MessageSquareHeart className="w-4 h-4 text-chamber-700" /> Pilot Chamber Feedback
            </h2>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={fbForm.category}
                onChange={(e) => setFbForm({ ...fbForm, category: e.target.value })}
                className="input-field py-2 text-xs"
              >
                <option value="UX">Workflow / UX</option>
                <option value="OCR">Bangla OCR Accuracy</option>
                <option value="LDMS">Document Vault</option>
                <option value="FEATURE">Feature Request</option>
              </select>
              <select
                value={fbForm.rating}
                onChange={(e) => setFbForm({ ...fbForm, rating: Number(e.target.value) })}
                className="input-field py-2 text-xs"
              >
                <option value={5}>5 — Excellent</option>
                <option value={4}>4 — Good</option>
                <option value={3}>3 — Average</option>
                <option value={2}>2 — Needs Work</option>
                <option value={1}>1 — Issue</option>
              </select>
            </div>
            <textarea
              required
              rows={3}
              value={fbForm.message}
              onChange={(e) => setFbForm({ ...fbForm, message: e.target.value })}
              placeholder="Share OCR accuracy notes or chamber workflow feedback..."
              className="input-field text-xs"
            />
            <button type="submit" disabled={feedbackMut.isPending} className="btn-primary w-full">
              Submit Pilot Feedback
            </button>
          </form>
        </div>
      </div>
    </AppShell>
  );
}
