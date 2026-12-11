"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, ChevronLeft, ChevronRight, Clock, FileUp, MessageSquare, UserCheck } from "lucide-react";
import { SampleDataBadge, SectionHeader } from "@/components/ui/SectionPrimitives";

const COLLAB_STEPS = [
  { step: "01", actor: "Muhuri (Kamrul Hasan)", role: "MUHURI", action: "CASE_CREATED", title: "Registers Case TS-412/2025", detail: "Links client Md. Abdul Karim, enters Joint District Judge Court, and assigns Senior Advocate." },
  { step: "02", actor: "Muhuri (Kamrul Hasan)", role: "MUHURI", action: "DOCUMENT_UPLOADED", title: "Uploads Certified RS Khatian & Order Sheet (v1)", detail: "File stored privately under UUID key with SHA-256 hash; BLDI OCR indexes Bangla + English pages." },
  { step: "03", actor: "Muhuri (Kamrul Hasan)", role: "MUHURI", action: "TASK_ASSIGNED", title: "Assigns Document Verification Task to Advocate", detail: "Notification delivered to Advocate Nusrat Jahan with due date set 1 day before hearing." },
  { step: "04", actor: "Advocate Nusrat Jahan", role: "LAWYER", action: "DOCUMENT_REVIEWED", title: "Reviews Document & Requests Page 2 Clarity", detail: "Leaves inline comment requesting a clearer scan of the mutation endorsement before approval." },
  { step: "05", actor: "Muhuri (Kamrul Hasan)", role: "MUHURI", action: "VERSION_UPLOADED", title: "Uploads v2 Revised Scan (v1 Preserved Immutably)", detail: "Original v1 remains untouched in LDMS; v2 automatically enters Lawyer review queue." },
  { step: "06", actor: "Advocate Nusrat Jahan", role: "LAWYER", action: "DOCUMENT_APPROVED", title: "Approves v2 as VERIFIED", detail: "Document badge flips to Verified and task transitions to DONE." },
  { step: "07", actor: "Nothighor Audit Engine", role: "SYSTEM", action: "TIMELINE_SYNCED", title: "Immutable Case Activity Timeline Updated", detail: "Managing Partner, Advocate, and Muhuri share one verifiable chronological record." },
];

export function CollaborationDemo() {
  const [idx, setIdx] = useState(0);

  return (
    <section className="py-20 lg:py-28 bg-white border-b border-ivory-300/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <SectionHeader
            eyebrow="LAWYER–MUHURI COLLABORATION"
            headline="One chamber. One shared understanding of every case."
            subheadline="Step through a real chamber workflow from Muhuri filing to Advocate approval—without lost WhatsApp messages."
          />
          <SampleDataBadge />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Interactive Stepper List */}
          <div className="lg:col-span-5 space-y-2">
            {COLLAB_STEPS.map((s, i) => {
              const active = i === idx;
              const done = i < idx;
              return (
                <button
                  key={s.step}
                  type="button"
                  onClick={() => setIdx(i)}
                  className={`w-full text-left p-3.5 rounded-2xl border transition flex items-start gap-3 ${
                    active
                      ? "bg-navy-900 text-white border-navy-900 shadow-editorial"
                      : done
                      ? "bg-emeraldBrand-50/70 border-emeraldBrand-600/25 text-navy-900"
                      : "bg-ivory-100 border-ivory-300 text-slateLegal-700 hover:bg-ivory-200/70"
                  }`}
                >
                  <span
                    className={`text-xs font-bold px-2 py-0.5 rounded-md shrink-0 ${
                      active
                        ? "bg-gold-500 text-navy-950"
                        : done
                        ? "bg-emeraldBrand-600 text-white"
                        : "bg-white text-navy-900 border border-ivory-300"
                    }`}
                  >
                    {s.step}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">{s.title}</div>
                    <div className={`text-[11px] mt-0.5 ${active ? "text-slate-300" : "text-slateLegal-500"}`}>
                      {s.actor}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Live Shared Timeline View */}
          <div className="lg:col-span-7 bg-ivory-100 rounded-3xl border border-ivory-300 p-6 sm:p-8 shadow-editorial space-y-6">
            <div className="flex items-center justify-between border-b border-ivory-300 pb-4">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-emeraldBrand-700">
                  Step {COLLAB_STEPS[idx].step} of {COLLAB_STEPS.length} · {COLLAB_STEPS[idx].action}
                </div>
                <h3 className="text-xl font-bold text-navy-900 mt-1">{COLLAB_STEPS[idx].title}</h3>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  aria-label="Previous step"
                  onClick={() => setIdx((p) => (p === 0 ? COLLAB_STEPS.length - 1 : p - 1))}
                  className="p-2 rounded-xl bg-white border border-ivory-300 hover:bg-ivory-200 text-navy-900"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next step"
                  onClick={() => setIdx((p) => (p + 1) % COLLAB_STEPS.length)}
                  className="p-2 rounded-xl bg-navy-900 text-white hover:bg-navy-800"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28 }}
              className="bg-white rounded-2xl border border-ivory-300 p-5 space-y-3"
            >
              <div className="flex items-center gap-2 text-xs font-bold text-navy-900">
                {COLLAB_STEPS[idx].role === "MUHURI" && <FileUp className="w-4 h-4 text-emeraldBrand-600" />}
                {COLLAB_STEPS[idx].role === "LAWYER" && <UserCheck className="w-4 h-4 text-gold-600" />}
                {COLLAB_STEPS[idx].role === "SYSTEM" && <CheckCircle2 className="w-4 h-4 text-emeraldBrand-600" />}
                <span>{COLLAB_STEPS[idx].actor}</span>
                <span className="px-2 py-0.5 rounded bg-ivory-200 text-[10px] font-bold">{COLLAB_STEPS[idx].role}</span>
              </div>
              <p className="text-sm text-slateLegal-600 leading-relaxed">{COLLAB_STEPS[idx].detail}</p>
            </motion.div>

            {/* Accumulated Activity Feed */}
            <div className="space-y-2">
              <div className="text-xs font-bold text-navy-900 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-slateLegal-500" /> Case Activity Feed ({idx + 1} recorded events)
              </div>
              <div className="space-y-1.5 max-h-48 overflow-y-auto">
                {COLLAB_STEPS.slice(0, idx + 1)
                  .reverse()
                  .map((ev) => (
                    <div key={ev.step} className="bg-white rounded-xl border border-ivory-200 px-3.5 py-2.5 text-xs flex items-center justify-between gap-2">
                      <span className="font-medium text-navy-900 truncate">{ev.title}</span>
                      <span className="text-[10px] font-mono text-emeraldBrand-700 shrink-0">{ev.action}</span>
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
