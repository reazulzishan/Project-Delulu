"use client";

import React, { useState } from "react";
import {
  BarChart3,
  Briefcase,
  CalendarDays,
  CheckSquare,
  FileText,
  Scale,
  Sparkles,
  Users,
  UserCheck,
} from "lucide-react";
import { SectionHeader } from "@/components/ui/SectionPrimitives";

const MODULES = [
  { id: "clients", name: "Clients", icon: Users, desc: "Bilingual client profiles, NID metadata, linked cases, and phone/WhatsApp communication logs." },
  { id: "cases", name: "Cases", icon: Briefcase, desc: "Full Bangladesh court case registry with parties, acts/sections, stages, and staff assignment." },
  { id: "documents", name: "Documents (LDMS)", icon: FileText, desc: "Private UUID storage, SHA-256 checksums, v1–vN revisions, and Lawyer approval workflow." },
  { id: "tasks", name: "Tasks", icon: CheckSquare, desc: "Case-scoped Lawyer–Muhuri tasks linked to hearings and documents with comment threads." },
  { id: "dates", name: "Court Dates", icon: CalendarDays, desc: "Mobile-first Today / Tomorrow / Overdue Cause List with 1-step post-hearing Next Date entry." },
  { id: "team", name: "Chamber Team", icon: UserCheck, desc: "Invitation-based onboarding and strict RBAC across Admin, Lawyer, Muhuri, and Client roles." },
  { id: "reports", name: "Audit & Reports", icon: BarChart3, desc: "Immutable chronological activity timeline, pilot telemetry, and storage/OCR usage metering." },
  { id: "ai", name: "AI Intelligence", icon: Sparkles, desc: "Bangla + English OCR, Bijoy normalization, entity extraction, cited summaries & drafting." },
];

export function EcosystemDiagram() {
  const [selected, setSelected] = useState(MODULES[2]);

  return (
    <section className="py-20 lg:py-28 bg-white border-b border-ivory-300/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <SectionHeader
          eyebrow="UNIFIED LEGAL WORKSPACE"
          headline="Eight connected modules operating on one shared source of truth."
          subheadline="Hover or select any module around the Nothighor core to see how data flows across your chamber."
          align="center"
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            {MODULES.map((m) => {
              const Icon = m.icon;
              const isSelected = selected.id === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onMouseEnter={() => setSelected(m)}
                  onFocus={() => setSelected(m)}
                  onClick={() => setSelected(m)}
                  className={`p-4 rounded-2xl border text-left transition ${
                    isSelected
                      ? "bg-navy-900 text-white border-navy-900 shadow-editorial"
                      : "bg-ivory-100 text-navy-900 border-ivory-300 hover:bg-ivory-200/70"
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 ${
                      isSelected ? "bg-white/10 text-gold-400" : "bg-white text-emeraldBrand-600 border border-ivory-300"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="text-sm font-bold">{m.name}</div>
                  <div className={`text-[11px] mt-1 ${isSelected ? "text-slate-300" : "text-slateLegal-500"}`}>
                    Connected module
                  </div>
                </button>
              );
            })}
          </div>

          {/* Central OS Inspector Card */}
          <div className="lg:col-span-4 rounded-3xl bg-navy-950 text-white p-6 sm:p-7 shadow-editorial-lg border border-white/10 space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gold-400">
              <Scale className="w-4 h-4" /> Nothighor Core Engine
            </div>
            <h3 className="text-xl font-bold">{selected.name}</h3>
            <p className="text-sm text-slate-300 leading-relaxed">{selected.desc}</p>
            <div className="pt-3 border-t border-white/10 text-xs text-emeraldBrand-500 font-semibold">
              ● Scoped to Chamber ID via PostgreSQL RLS
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
