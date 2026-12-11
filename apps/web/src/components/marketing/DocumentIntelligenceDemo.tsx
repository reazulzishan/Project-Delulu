"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, FileSearch, ShieldAlert, Sparkles } from "lucide-react";
import { SampleDataBadge, SectionHeader } from "@/components/ui/SectionPrimitives";

interface DemoField {
  id: string;
  label: string;
  value: string;
  page: number;
  confidence: number;
  regionTop: string;
  regionHeight: string;
}

const INITIAL_FIELDS: DemoField[] = [
  { id: "type", label: "Document Type", value: "Land Documents — RS Khatian & Order Sheet", page: 1, confidence: 95, regionTop: "10%", regionHeight: "11%" },
  { id: "case_no", label: "Case Number", value: "TS-412/2025", page: 1, confidence: 93, regionTop: "23%", regionHeight: "9%" },
  { id: "court", label: "Court Name", value: "Joint District Judge Court, 2nd Court, Dhaka", page: 1, confidence: 91, regionTop: "34%", regionHeight: "10%" },
  { id: "parties", label: "Parties", value: "Md. Abdul Karim vs. Rafiqul Islam", page: 1, confidence: 88, regionTop: "47%", regionHeight: "10%" },
  { id: "khatian", label: "Khatian & Dag", value: "RS Khatian 4512 · Dag 1128 (Mouza: Dhanmondi)", page: 1, confidence: 89, regionTop: "61%", regionHeight: "11%" },
  { id: "date", label: "Next Hearing Date", value: "18/12/2026 (Needs Human Confirmation)", page: 1, confidence: 74, regionTop: "76%", regionHeight: "11%" },
];

export function DocumentIntelligenceDemo() {
  const [selectedId, setSelectedId] = useState<string>("case_no");
  const [approvedIds, setApprovedIds] = useState<Record<string, boolean>>({});

  const activeField = INITIAL_FIELDS.find((f) => f.id === selectedId) || INITIAL_FIELDS[0];
  const approvedCount = Object.values(approvedIds).filter(Boolean).length;

  const toggleApprove = (id: string) => {
    setApprovedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section className="py-20 lg:py-28 bg-ivory-100 border-b border-ivory-300/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <SectionHeader
            eyebrow="BANGLA LEGAL DOCUMENT INTELLIGENCE (BLDI)"
            headline="Your legal documents, understood beyond the scanned page."
            subheadline="Hover or click any extracted field to trace its exact source on the document, inspect its confidence score, and test human-in-the-loop verification."
          />
          <SampleDataBadge label="Interactive Sample Demo" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left: Scanned Document Preview with Dynamic Source Highlight */}
          <div className="lg:col-span-6 bg-white rounded-3xl border border-ivory-300 shadow-editorial p-5 sm:p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between pb-3 border-b border-ivory-200 text-xs">
              <span className="font-bold text-navy-900 inline-flex items-center gap-1.5">
                <FileSearch className="w-4 h-4 text-emeraldBrand-600" /> Scanned Legal Document · Page 1 of 1
              </span>
              <span className="text-[11px] font-mono text-slateLegal-500">Bangla + English OCR</span>
            </div>

            <div className="relative my-5 rounded-2xl bg-[#FCFBF7] border border-ivory-300 p-6 font-serif text-navy-900 space-y-4 min-h-[360px] overflow-hidden shadow-inner">
              {/* Highlight Overlay synced to selected field */}
              <motion.div
                animate={{ top: activeField.regionTop, height: activeField.regionHeight }}
                transition={{ duration: 0.25 }}
                className="pointer-events-none absolute left-4 right-4 rounded-lg bg-emeraldBrand-500/15 border-2 border-emeraldBrand-600/60"
              />

              <div className="relative z-10 text-center border-b border-ivory-300 pb-2">
                <div className="text-xs font-bold uppercase tracking-widest text-slateLegal-600">
                  আদেশনামা ও খতিয়ান নথি · Certified Court Extract
                </div>
                <div className="text-sm font-bold mt-1">RS Khatian &amp; Title Suit Record</div>
              </div>

              <div className="relative z-10 space-y-3 text-xs sm:text-sm leading-relaxed">
                <div><strong>মামলা নং / Case No:</strong> TS-412/2025</div>
                <div><strong>আদালত / Court:</strong> বিজ্ঞ যুগ্ম জেলা জজ, ২য় আদালত, ঢাকা (Joint District Judge Court, 2nd Court, Dhaka)</div>
                <div><strong>পক্ষগণ / Parties:</strong> মোঃ আব্দুল করিম (Md. Abdul Karim) বনাম রফিকুল ইসলাম (Rafiqul Islam)</div>
                <div><strong>জমির বিবরণ:</strong> আর.এস খতিয়ান নং ৪৫১২, দাগ নং ১১২৮, মৌজা: ধানমন্ডি, ঢাকা।</div>
                <div><strong>পরবর্তী তারিখ / Next Date:</strong> ১৮/১২/২০২৬ — সাক্ষ্য ও দলিল যাচাইয়ের জন্য ধার্য।</div>
              </div>
            </div>

            <div className="flex items-start gap-2 text-[11px] text-slateLegal-600 bg-ivory-100 p-3 rounded-xl border border-ivory-200">
              <ShieldAlert className="w-4 h-4 text-gold-600 shrink-0 mt-0.5" />
              <span>
                Source-linked verification: AI never overwrites verified legal dates or case fields until a Muhuri or Advocate explicitly approves.
              </span>
            </div>
          </div>

          {/* Right: Extracted Fields with Confidence & Human Approval */}
          <div className="lg:col-span-6 bg-white rounded-3xl border border-ivory-300 shadow-editorial p-5 sm:p-6 flex flex-col justify-between space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-ivory-200">
              <div className="text-xs font-bold text-navy-900 inline-flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-emeraldBrand-600" /> Extracted Metadata (Human Verification Required)
              </div>
              <span className="text-xs font-semibold text-emeraldBrand-700">
                {approvedCount} / {INITIAL_FIELDS.length} Approved
              </span>
            </div>

            <div className="space-y-2.5 flex-1">
              {INITIAL_FIELDS.map((f) => {
                const isApproved = !!approvedIds[f.id];
                const isSelected = selectedId === f.id;
                const lowConfidence = f.confidence < 80;
                return (
                  <div
                    key={f.id}
                    onMouseEnter={() => setSelectedId(f.id)}
                    onClick={() => setSelectedId(f.id)}
                    className={`p-3.5 rounded-2xl border cursor-pointer transition ${
                      isSelected
                        ? "border-navy-900 bg-ivory-50 shadow-sm"
                        : lowConfidence && !isApproved
                        ? "border-amber-300 bg-amber-50/40"
                        : "border-ivory-300 bg-white hover:bg-ivory-50"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-navy-900">{f.label}</span>
                      <div className="flex items-center gap-2 text-[11px]">
                        <span className="font-mono text-slateLegal-500">Page {f.page}</span>
                        <span
                          className={`font-bold px-2 py-0.5 rounded-full ${
                            lowConfidence ? "bg-amber-100 text-amber-900" : "bg-emeraldBrand-50 text-emeraldBrand-700"
                          }`}
                        >
                          {f.confidence}% conf.
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 mt-1.5">
                      <span className="text-sm font-medium text-slateLegal-700">{f.value}</span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleApprove(f.id);
                        }}
                        className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                          isApproved
                            ? "bg-emeraldBrand-600 text-white"
                            : "bg-ivory-200 hover:bg-navy-900 hover:text-white text-navy-900"
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {isApproved ? "Approved" : "Approve"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
