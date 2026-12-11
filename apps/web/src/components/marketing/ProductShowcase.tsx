"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Briefcase,
  CheckCircle2,
  FileSearch,
  LayoutDashboard,
  Sparkles,
  Users,
} from "lucide-react";
import { tabContentVariant } from "@/animations/variants";
import { SampleDataBadge, SectionHeader } from "@/components/ui/SectionPrimitives";

const TABS = [
  {
    id: "overview",
    label: "Overview",
    icon: LayoutDashboard,
    title: "Role-Specific Chamber Command Center",
    desc: "Advocates see documents awaiting approval and assigned hearings, while Muhuris see today's cause list, pending filing tasks, and quick next-date actions.",
    bullets: ["Dedicated Muhuri & Advocate views", "Real-time notifications & unread queue", "Immutable chamber activity feed"],
    metrics: [
      { k: "Today's Cause List", v: "6 Hearings" },
      { k: "Pending Reviews", v: "3 Docs" },
      { k: "Task Completion", v: "91%" },
    ],
  },
  {
    id: "cases",
    label: "Case Management",
    icon: Briefcase,
    title: "Structured Matter Files Built for BD Courts",
    desc: "Track District Judge, CMM, High Court Division, and Land Survey Tribunal cases with linked client profiles, opposing parties, acts/sections, and full hearing history.",
    bullets: ["Bangladesh court tier & case-stage taxonomy", "Plaintiff, Defendant, Petitioner & Witness registry", "Atomic post-hearing Outcome + Next Date entry"],
    metrics: [
      { k: "Sample Case", v: "TS-412/2025" },
      { k: "Court", v: "2nd Joint District" },
      { k: "Stage", v: "Evidence" },
    ],
  },
  {
    id: "documents",
    label: "Document Intelligence",
    icon: FileSearch,
    title: "11-Table LDMS + Bangla Legal OCR",
    desc: "Every PDF or scan is stored privately under immutable UUID keys with SHA-256 verification, version history (v1 → v2 → Approved), and source-cited Bangla/English OCR.",
    bullets: ["3 independent statuses: Processing, Review, Lifecycle", "Bijoy ANSI & Bangla Unicode text normalization", "Short-lived signed URLs for private previews"],
    metrics: [
      { k: "OCR Engine", v: "Bangla + English" },
      { k: "Version Control", v: "Immutable v1..vN" },
      { k: "Access", v: "Signed URLs" },
    ],
  },
  {
    id: "collaboration",
    label: "Collaboration",
    icon: Users,
    title: "Connected Lawyer–Muhuri Execution",
    desc: "Eliminate lost WhatsApp voice notes. Assign hearing prep tasks, comment directly on case deliverables, and enforce explicit Advocate approval before documents are finalized.",
    bullets: ["Role-scoped permissions (Admin, Lawyer, Muhuri, Client)", "Threaded task comments & status transitions", "Controlled expiring shares for Client Portal"],
    metrics: [
      { k: "Roles", v: "4 RBAC Tiers" },
      { k: "Approval Gate", v: "Advocate Sign-Off" },
      { k: "Audit Log", v: "100% Immutable" },
    ],
  },
  {
    id: "workflows",
    label: "Smart Workflows",
    icon: Sparkles,
    title: "Gap Detection & Bilingual Legal Drafting",
    desc: "Automatically detect missing petitions, client NIDs, pending reviews, or duplicate checksum uploads—and pre-fill Bangla/English templates that require Advocate approval before export.",
    bullets: ["Never auto-sets legal deadlines without confirmation", "Pre-filled Bangla Time Petition & English Legal Notice", "Advocate approval required before DOCX export"],
    metrics: [
      { k: "Readiness Check", v: "5 Automated Rules" },
      { k: "Templates", v: "Bangla & English" },
      { k: "Guardrail", v: "Human Verified" },
    ],
  },
];

export function ProductShowcase() {
  const [activeId, setActiveId] = useState(TABS[0].id);
  const active = TABS.find((t) => t.id === activeId) || TABS[0];

  return (
    <section className="py-20 lg:py-28 bg-white border-b border-ivory-300/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <SectionHeader
            eyebrow="INTERACTIVE PRODUCT SHOWCASE"
            headline="Explore how every module works together inside one system."
            subheadline="Select any workspace capability below to inspect how Nothighor structures legal operations."
          />
          <SampleDataBadge />
        </div>

        {/* Interactive Tab Strip */}
        <div role="tablist" aria-label="Product showcase modules" className="flex flex-wrap gap-2">
          {TABS.map((t) => {
            const Icon = t.icon;
            const isSelected = t.id === activeId;
            return (
              <button
                key={t.id}
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveId(t.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border transition ${
                  isSelected
                    ? "bg-navy-900 text-white border-navy-900 shadow-sm"
                    : "bg-ivory-100 text-slateLegal-700 border-ivory-300 hover:bg-ivory-200"
                }`}
              >
                <Icon className={`w-4 h-4 ${isSelected ? "text-gold-400" : "text-slateLegal-500"}`} />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Animated Preview Canvas */}
        <div className="rounded-3xl border border-ivory-300 bg-ivory-100 p-6 sm:p-8 shadow-editorial">
          <AnimatePresence mode="wait">
            <motion.div
              key={active.id}
              variants={tabContentVariant}
              initial="initial"
              animate="animate"
              exit="exit"
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
            >
              <div className="lg:col-span-5 space-y-5">
                <h3 className="text-2xl font-bold text-navy-900">{active.title}</h3>
                <p className="text-sm text-slateLegal-600 leading-relaxed">{active.desc}</p>
                <ul className="space-y-2.5">
                  {active.bullets.map((b) => (
                    <li key={b} className="flex items-start gap-2.5 text-sm text-navy-900 font-medium">
                      <CheckCircle2 className="w-4 h-4 text-emeraldBrand-600 shrink-0 mt-0.5" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="lg:col-span-7 bg-white rounded-2xl border border-ivory-300 p-5 sm:p-6 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-ivory-200 pb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-navy-900">
                    Nothighor · {active.label}
                  </span>
                  <span className="text-[11px] font-semibold text-emeraldBrand-700 bg-emeraldBrand-50 px-2.5 py-0.5 rounded-full">
                    PostgreSQL RLS Active
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {active.metrics.map((m) => (
                    <div key={m.k} className="p-3.5 rounded-xl bg-ivory-100 border border-ivory-200">
                      <div className="text-[11px] text-slateLegal-500 font-medium">{m.k}</div>
                      <div className="text-sm font-bold text-navy-900 mt-1">{m.v}</div>
                    </div>
                  ))}
                </div>
                <div className="p-4 rounded-xl bg-navy-950 text-slate-200 text-xs space-y-2 font-mono">
                  <div className="text-gold-400">▸ Live Architecture Flow ({active.label})</div>
                  <div className="text-slate-300">
                    Chamber Context → Role Guard (Admin/Lawyer/Muhuri/Client) → Immutable Audit Log → Real-Time Sync
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
