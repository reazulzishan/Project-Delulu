"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { SITE_EN } from "@/content/en/site";
import { SITE_BN } from "@/content/bn/site";
import { useI18n } from "@/lib/i18n";
import { SectionHeader } from "@/components/ui/SectionPrimitives";

export function FaqSection() {
  const { locale } = useI18n();
  const c = locale === "bn" ? SITE_BN.faq : SITE_EN.faq;
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section id="faq" className="py-20 lg:py-28 bg-white border-b border-ivory-300/80">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <SectionHeader eyebrow={c.eyebrow} headline={c.headline} align="center" />

        <div className="divide-y divide-ivory-300 border-t border-b border-ivory-300">
          {c.items.map((item, idx) => {
            const open = openIdx === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setOpenIdx(open ? null : idx)}
                  className="w-full py-5 text-left flex items-center justify-between gap-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-emeraldBrand-600 rounded-lg"
                >
                  <span className="font-bold text-sm sm:text-base text-navy-900">{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slateLegal-500 shrink-0 transition-transform duration-200 ${
                      open ? "rotate-180 text-emeraldBrand-600" : ""
                    }`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {open && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.24 }}
                      className="overflow-hidden"
                    >
                      <p className="pb-5 text-sm text-slateLegal-600 leading-relaxed">{item.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
