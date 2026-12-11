"use client";

import React, { useState } from "react";
import { CalendarDays, FileText, Search, Users } from "lucide-react";
import { SampleDataBadge, SectionHeader } from "@/components/ui/SectionPrimitives";

const SAMPLE_CASES = [
  {
    id: "TS-412/2025",
    title: "Md. Abdul Karim vs. Rafiqul Islam — Land Title & Mutation Suit",
    court: "Joint District Judge Court, 2nd Court, Dhaka",
    client: "Md. Abdul Karim",
    parties: "Plaintiff: Md. Abdul Karim · Defendant: Rafiqul Islam",
    team: "Adv. Nusrat Jahan · Muhuri Kamrul Hasan",
    status: "ACTIVE",
    stage: "Documentary Evidence",
    nextDate: "18 Dec 2026",
    docs: ["RS Khatian 4512 (Verified v2)", "Plaint / Arji (Verified v1)", "Order Sheet 02 Dec (Pending)"],
    tasks: ["Collect certified copy of Mutation Deed (In Progress)", "Prepare witness list (Todo)"],
  },
  {
    id: "GR-889/2025",
    title: "State vs. Padma Agro Director — Anticipatory Bail Petition",
    court: "Chief Metropolitan Magistrate (CMM) Court, Dhaka",
    client: "Padma Agro Industries Ltd.",
    parties: "Petitioner: Padma Agro · Respondent: The State",
    team: "Barrister Tariq Rahman · Muhuri Kamrul Hasan",
    status: "ACTIVE",
    stage: "Bail Confirmation (Sec 498 CrPC)",
    nextDate: "21 Dec 2026",
    docs: ["Bail Petition (Verified v1)", "FIR Certified Copy (Verified v1)", "Vakalatnama (Verified v1)"],
    tasks: ["Confirm bail bond surety documents (Urgent)"],
  },
  {
    id: "WP-1042/2026",
    title: "Eastern Textile Ltd. vs. NBR — Customs Valuation Writ Petition",
    court: "High Court Division, Supreme Court of Bangladesh",
    client: "Eastern Textile Ltd.",
    parties: "Petitioner: Eastern Textile · Respondent: National Board of Revenue",
    team: "Barrister Tariq Rahman · Adv. Nusrat Jahan",
    status: "STAYED",
    stage: "Rule Nisi Hearing",
    nextDate: "06 Jan 2027",
    docs: ["Writ Petition & Annexures (Verified v3)", "Stay Order Copy (Verified v1)"],
    tasks: ["File affidavit-in-reply (High)"],
  },
];

export function CaseManagementPreview() {
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(SAMPLE_CASES[0].id);

  const filtered = SAMPLE_CASES.filter(
    (c) =>
      c.id.toLowerCase().includes(query.toLowerCase()) ||
      c.title.toLowerCase().includes(query.toLowerCase()) ||
      c.court.toLowerCase().includes(query.toLowerCase())
  );
  const current = filtered.find((c) => c.id === selectedId) || filtered[0] || SAMPLE_CASES[0];

  return (
    <section className="py-20 lg:py-28 bg-ivory-100 border-b border-ivory-300/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <SectionHeader
            eyebrow="SMART CASE MANAGEMENT"
            headline="Every detail of a matter—connected, searchable and ready for court."
            subheadline="Filter fictional sample cases below to inspect how Nothighor unifies parties, court dates, LDMS documents, and tasks."
          />
          <SampleDataBadge label="Fictional Sample Data" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Searchable Case List */}
          <div className="lg:col-span-5 bg-white rounded-3xl border border-ivory-300 p-5 shadow-editorial space-y-4">
            <div className="relative">
              <Search className="w-4 h-4 text-slateLegal-400 absolute left-3.5 top-3" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter by case no, court, or title..."
                aria-label="Filter sample cases"
                className="w-full pl-10 pr-3.5 py-2.5 text-xs bg-ivory-100 border border-ivory-300 rounded-xl focus:outline-none focus:border-navy-900"
              />
            </div>
            <div className="space-y-2.5">
              {filtered.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedId(c.id)}
                  className={`w-full text-left p-4 rounded-2xl border transition ${
                    current.id === c.id
                      ? "bg-navy-900 text-white border-navy-900 shadow-sm"
                      : "bg-ivory-50 border-ivory-300 hover:bg-ivory-200/60 text-navy-900"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-sm">{c.id}</span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        current.id === c.id ? "bg-emeraldBrand-600 text-white" : "bg-emeraldBrand-50 text-emeraldBrand-700"
                      }`}
                    >
                      {c.status}
                    </span>
                  </div>
                  <div className={`text-xs mt-1 line-clamp-1 ${current.id === c.id ? "text-slate-200" : "text-slateLegal-600"}`}>
                    {c.title}
                  </div>
                  <div className={`text-[11px] mt-1 ${current.id === c.id ? "text-gold-400" : "text-slateLegal-500"}`}>
                    Next Date: {c.nextDate}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Case Dossier Panel */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-ivory-300 p-6 sm:p-7 shadow-editorial space-y-5">
            <div className="border-b border-ivory-200 pb-4 flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-emeraldBrand-700">
                  {current.id} · {current.stage}
                </div>
                <h3 className="text-xl font-bold text-navy-900 mt-1">{current.title}</h3>
                <div className="text-xs text-slateLegal-600 mt-1">{current.court}</div>
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gold-100 border border-gold-400/50 text-xs font-bold text-navy-900">
                <CalendarDays className="w-3.5 h-3.5 text-gold-600" /> {current.nextDate}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-ivory-100 border border-ivory-200">
                <div className="text-slateLegal-500 font-semibold flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5" /> Parties
                </div>
                <div className="text-navy-900 font-medium mt-1">{current.parties}</div>
              </div>
              <div className="p-3.5 rounded-xl bg-ivory-100 border border-ivory-200">
                <div className="text-slateLegal-500 font-semibold">Assigned Chamber Team</div>
                <div className="text-navy-900 font-medium mt-1">{current.team}</div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="text-xs font-bold text-navy-900 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-emeraldBrand-600" /> Linked LDMS Documents
                </div>
                {current.docs.map((d) => (
                  <div key={d} className="text-xs px-3 py-2 rounded-xl bg-ivory-50 border border-ivory-200 text-navy-900">
                    {d}
                  </div>
                ))}
              </div>
              <div className="space-y-2">
                <div className="text-xs font-bold text-navy-900">Active Case Tasks</div>
                {current.tasks.map((t) => (
                  <div key={t} className="text-xs px-3 py-2 rounded-xl bg-ivory-50 border border-ivory-200 text-slateLegal-700">
                    • {t}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
