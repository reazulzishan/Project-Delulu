"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Check, ArrowRight } from "lucide-react";
import { PRICING_PLANS } from "@/content/pricing";
import { useI18n } from "@/lib/i18n";
import { SectionHeader } from "@/components/ui/SectionPrimitives";

export function PricingSection() {
  const { locale } = useI18n();
  const [billing, setBilling] = useState<"monthly" | "yearly">("monthly");

  return (
    <section id="pricing" className="py-20 lg:py-28 bg-ivory-100 border-b border-ivory-300/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <SectionHeader
            eyebrow={locale === "bn" ? "স্বচ্ছ ও নমনীয় প্ল্যান" : "TRANSPARENT CONFIGURABLE PRICING"}
            headline={
              locale === "bn"
                ? "একক অ্যাডভোকেট থেকে বৃহৎ চেম্বার—সবার জন্য উপযোগী প্ল্যান।"
                : "Plans structured around chamber size, storage and transparent AI usage."
            }
            subheadline={
              locale === "bn"
                ? "এআই ও ওসিআর ব্যবহারের সীমা স্পষ্টভাবে নির্ধারিত—কোনো গোপন চার্জ নেই।"
                : "Clear seat limits, encrypted storage quotas, and transparent monthly OCR & AI page allocations."
            }
          />

          {/* Accessible Monthly / Yearly Switch */}
          <div
            role="group"
            aria-label="Billing frequency"
            className="inline-flex p-1 rounded-2xl bg-white border border-ivory-300 shadow-sm self-start md:self-auto"
          >
            {(["monthly", "yearly"] as const).map((period) => (
              <button
                key={period}
                type="button"
                aria-pressed={billing === period}
                onClick={() => setBilling(period)}
                className={`relative px-4 py-2 rounded-xl text-xs font-bold transition ${
                  billing === period ? "text-white" : "text-slateLegal-600 hover:text-navy-900"
                }`}
              >
                {billing === period && (
                  <motion.span
                    layoutId="pricing-pill"
                    className="absolute inset-0 bg-navy-900 rounded-xl -z-0"
                    transition={{ type: "spring", stiffness: 360, damping: 30 }}
                  />
                )}
                <span className="relative z-10">
                  {period === "monthly"
                    ? locale === "bn" ? "মাসিক" : "Monthly"
                    : locale === "bn" ? "বার্ষিক (সাশ্রয়ী)" : "Yearly (Save 20%)"}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
          {PRICING_PLANS.map((plan) => (
            <div
              key={plan.id}
              className={`rounded-3xl p-6 flex flex-col justify-between gap-6 transition ${
                plan.recommended
                  ? "bg-navy-900 text-white border-2 border-gold-500 shadow-editorial-lg"
                  : "bg-white text-navy-900 border border-ivory-300 shadow-editorial"
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-lg font-bold">{plan.name[locale]}</h3>
                  {plan.recommended && (
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-gold-500 text-navy-950">
                      Recommended
                    </span>
                  )}
                </div>

                <p className={`text-xs leading-relaxed ${plan.recommended ? "text-slate-300" : "text-slateLegal-600"}`}>
                  {plan.audience[locale]}
                </p>

                <div className="pt-2 pb-3 border-b border-current/10">
                  <div className="text-xl font-bold">
                    {billing === "monthly" ? plan.monthlyLabel[locale] : plan.yearlyLabel[locale]}
                  </div>
                </div>

                <div className={`space-y-2 text-xs ${plan.recommended ? "text-slate-200" : "text-slateLegal-700"}`}>
                  <div><strong>Users:</strong> {plan.usersLimit[locale]}</div>
                  <div><strong>Cases:</strong> {plan.caseCapacity[locale]}</div>
                  <div><strong>Storage:</strong> {plan.storageLimit[locale]}</div>
                  <div><strong>AI Usage:</strong> {plan.aiCredits[locale]}</div>
                  <div><strong>Support:</strong> {plan.support[locale]}</div>
                </div>

                <ul className="space-y-2 pt-3 border-t border-current/10">
                  {plan.includedModules[locale].map((m) => (
                    <li key={m} className="flex items-start gap-2 text-xs">
                      <Check className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${plan.recommended ? "text-emeraldBrand-500" : "text-emeraldBrand-600"}`} />
                      <span>{m}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                href={plan.ctaHref}
                className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition ${
                  plan.recommended
                    ? "bg-emeraldBrand-600 hover:bg-emeraldBrand-500 text-white"
                    : "bg-navy-900 hover:bg-navy-800 text-white"
                }`}
              >
                {plan.code === "STARTER"
                  ? locale === "bn" ? "বিনামূল্যে শুরু করুন" : "Start Free Workspace"
                  : locale === "bn" ? "পাইলট ও মূল্য জানুন" : "Request Pilot Pricing"}
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
