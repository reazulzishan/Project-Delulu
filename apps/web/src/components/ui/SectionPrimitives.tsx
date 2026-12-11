"use client";

import React from "react";
import { motion } from "framer-motion";
import { fadeUpVariant } from "@/animations/variants";

export function MotionReveal({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      variants={fadeUpVariant}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.15 }}
      transition={{ delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function SectionHeader({
  eyebrow,
  headline,
  subheadline,
  align = "left",
  dark = false,
}: {
  eyebrow: string;
  headline: string;
  subheadline?: string;
  align?: "left" | "center";
  dark?: boolean;
}) {
  return (
    <div className={align === "center" ? "text-center max-w-3xl mx-auto" : "max-w-3xl"}>
      <div
        className={`inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] ${
          dark ? "text-gold-400" : "text-emeraldBrand-600"
        }`}
      >
        <span className={`w-1.5 h-1.5 rounded-full ${dark ? "bg-gold-400" : "bg-emeraldBrand-600"}`} />
        {eyebrow}
      </div>
      <h2
        className={`mt-3 text-3xl sm:text-4xl font-bold tracking-tight leading-[1.15] ${
          dark ? "text-white" : "text-navy-900"
        }`}
      >
        {headline}
      </h2>
      {subheadline && (
        <p
          className={`mt-4 text-base leading-relaxed ${
            dark ? "text-slate-300" : "text-slateLegal-600"
          }`}
        >
          {subheadline}
        </p>
      )}
    </div>
  );
}

export function SampleDataBadge({ label = "Interactive Sample Preview" }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-gold-100 text-navy-900 border border-gold-400/50">
      <span className="w-1.5 h-1.5 rounded-full bg-gold-600" />
      {label}
    </span>
  );
}
