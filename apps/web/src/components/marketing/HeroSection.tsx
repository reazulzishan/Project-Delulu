"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  Cpu,
  FileText,
  Play,
  ShieldCheck,
  Upload,
} from "lucide-react";
import { SITE_EN } from "@/content/en/site";
import { SITE_BN } from "@/content/bn/site";
import { useI18n } from "@/lib/i18n";
import { EASE_EDITORIAL } from "@/animations/transitions";
import { SampleDataBadge } from "@/components/ui/SectionPrimitives";

const SEQUENCE_STEPS = [
  { id: 0, label: "Uploading Order Sheet (PDF)", status: "UPLOADED", progress: 35, badge: "Uploading..." },
  { id: 1, label: "Bangla + English OCR Recognition", status: "PROCESSING", progress: 72, badge: "OCR 94%" },
  { id: 2, label: "Extracted: TS-412/2025 · Next Date 18 Dec", status: "PENDING", progress: 100, badge: "Awaiting Review" },
  { id: 3, label: "Advocate Verified · Case Timeline Updated", status: "VERIFIED", progress: 100, badge: "Verified" },
];

export function HeroSection() {
  const { locale } = useI18n();
  const c = locale === "bn" ? SITE_BN.hero : SITE_EN.hero;
  const [stepIdx, setStepIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setStepIdx((prev) => (prev + 1) % SEQUENCE_STEPS.length);
    }, 3200);
    return () => clearInterval(timer);
  }, []);

  const current = SEQUENCE_STEPS[stepIdx];

  return (
    <section className="relative overflow-hidden bg-ivory-100 pt-10 pb-20 lg:pt-16 lg:pb-28 border-b border-ivory-300/80">
      {/* Subtle architectural grid background */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            "radial-gradient(#C5A46D 0.75px, transparent 0.75px)",
          backgroundSize: "28px 28px",
        }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left Editorial Column */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE_EDITORIAL }}
            className="lg:col-span-5 space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-ivory-300 shadow-sm text-[11px] font-bold uppercase tracking-[0.16em] text-navy-900">
              <span className="w-2 h-2 rounded-full bg-emeraldBrand-600" />
              {c.eyebrow}
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[50px] font-bold tracking-[-0.025em] leading-[1.08] text-navy-900">
              {c.headline}
            </h1>

            <p className="text-base sm:text-[17px] text-slateLegal-600 leading-[1.68]">
              {c.subheadline}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold shadow-editorial transition"
              >
                {c.primaryCta}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white hover:bg-ivory-200/70 border border-ivory-300 text-navy-900 text-sm font-semibold transition"
              >
                <Play className="w-3.5 h-3.5 text-emeraldBrand-600" />
                {c.secondaryCta}
              </a>
            </div>

            <div className="flex items-center gap-4 pt-1">
              <Link
                href="/contact"
                className="text-sm font-semibold text-emeraldBrand-700 hover:text-emeraldBrand-600 underline underline-offset-4"
              >
                {c.tertiaryCta} →
              </Link>
            </div>

            <p className="text-[11px] text-slateLegal-500 leading-relaxed pt-3 border-t border-ivory-300">
              {c.disclaimer}
            </p>
          </motion.div>

          {/* Right High-Fidelity Nothighor Application Preview */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.12, ease: EASE_EDITORIAL }}
            className="lg:col-span-7"
          >
            <div className="relative bg-white rounded-3xl border border-ivory-300 shadow-editorial-lg overflow-hidden">
              {/* App Window Chrome */}
              <div className="bg-navy-950 px-5 py-3.5 flex items-center justify-between text-white">
                <div className="flex items-center gap-3">
                  <div className="flex gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-white/25" />
                    <span className="w-2.5 h-2.5 rounded-full bg-white/25" />
                    <span className="w-2.5 h-2.5 rounded-full bg-white/25" />
                  </div>
                  <span className="text-xs font-semibold text-slate-200">
                    Nothighor · Chamber Workspace (Dhaka Judge Court)
                  </span>
                </div>
                <SampleDataBadge label="Sample Preview" />
              </div>

              {/* Dashboard Grid */}
              <div className="p-5 sm:p-6 space-y-5 bg-ivory-50">
                {/* KPI Row */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { label: "Active Cases", value: "48", tone: "text-navy-900" },
                    { label: "Today's Hearings", value: "06", tone: "text-amber-700" },
                    { label: "Awaiting Approval", value: stepIdx === 3 ? "02" : "03", tone: "text-emeraldBrand-700" },
                    { label: "Open Tasks", value: "11", tone: "text-navy-900" },
                  ].map((k) => (
                    <div key={k.label} className="bg-white rounded-xl border border-ivory-300 p-3">
                      <div className="text-[11px] font-medium text-slateLegal-500">{k.label}</div>
                      <div className={`text-2xl font-bold mt-1 ${k.tone}`}>{k.value}</div>
                    </div>
                  ))}
                </div>

                {/* Live Sequence Card (Document Upload -> OCR -> Extracted -> Verified) */}
                <div className="bg-white rounded-2xl border border-ivory-300 p-4 shadow-sm space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-navy-900">
                      {stepIdx === 0 && <Upload className="w-4 h-4 text-navy-700" />}
                      {stepIdx === 1 && <Cpu className="w-4 h-4 text-emeraldBrand-600" />}
                      {stepIdx === 2 && <FileText className="w-4 h-4 text-gold-600" />}
                      {stepIdx === 3 && <CheckCircle2 className="w-4 h-4 text-emeraldBrand-600" />}
                      <span>{current.label}</span>
                    </div>
                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                        stepIdx === 3
                          ? "bg-emeraldBrand-50 text-emeraldBrand-700 border-emeraldBrand-600/30"
                          : "bg-gold-100 text-navy-900 border-gold-400/50"
                      }`}
                    >
                      {current.badge}
                    </span>
                  </div>

                  <div className="h-1.5 rounded-full bg-ivory-200 overflow-hidden">
                    <motion.div
                      key={stepIdx}
                      initial={{ width: "20%" }}
                      animate={{ width: `${current.progress}%` }}
                      transition={{ duration: 0.65, ease: EASE_EDITORIAL }}
                      className={`h-full rounded-full ${
                        stepIdx === 3 ? "bg-emeraldBrand-600" : "bg-navy-900"
                      }`}
                    />
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slateLegal-500">
                    <span>RS_Khatian_4512_Order_Sheet.pdf · Page 1</span>
                    <button
                      type="button"
                      onClick={() => setStepIdx((stepIdx + 1) % SEQUENCE_STEPS.length)}
                      className="font-semibold text-emeraldBrand-700 hover:underline"
                    >
                      Next Stage →
                    </button>
                  </div>
                </div>

                {/* Lower Split: Cause List + Activity */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-white rounded-2xl border border-ivory-300 p-4 space-y-2.5">
                    <div className="flex items-center justify-between text-xs font-bold text-navy-900">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays className="w-3.5 h-3.5 text-emeraldBrand-600" /> Today&apos;s Cause List
                      </span>
                      <span className="text-[10px] text-slateLegal-500">Dhaka Courts</span>
                    </div>
                    {[
                      { num: "TS-412/2025", court: "Joint District Judge 2nd", stage: "RS Khatian Evidence" },
                      { num: "GR-889/2025", court: "CMM Court Room 5", stage: "Bail Confirmation" },
                    ].map((row) => (
                      <div key={row.num} className="p-2.5 rounded-xl bg-ivory-100/80 border border-ivory-200 text-xs">
                        <div className="font-bold text-navy-900">{row.num}</div>
                        <div className="text-[11px] text-slateLegal-600">{row.court} · {row.stage}</div>
                      </div>
                    ))}
                  </div>

                  <div className="bg-white rounded-2xl border border-ivory-300 p-4 space-y-2.5">
                    <div className="flex items-center justify-between text-xs font-bold text-navy-900">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-gold-600" /> Chamber Activity
                      </span>
                      <ShieldCheck className="w-3.5 h-3.5 text-emeraldBrand-600" />
                    </div>
                    <div className="space-y-2 text-[11px]">
                      <div className="p-2 rounded-lg bg-ivory-100/80">
                        <span className="font-semibold text-navy-900">Kamrul (Muhuri)</span> uploaded Order Sheet v2
                      </div>
                      <div className="p-2 rounded-lg bg-emeraldBrand-50 border border-emeraldBrand-600/20">
                        <span className="font-semibold text-navy-900">Adv. Nusrat</span>{" "}
                        {stepIdx === 3 ? "verified RS Khatian 4512" : "assigned hearing prep task"}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
