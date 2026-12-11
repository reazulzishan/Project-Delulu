"use client";

import React from "react";
import { SiteHeader } from "@/components/reference/SiteHeader";
import {
  FinalCtaSection,
  SiteFooter,
  TrustControlsSection,
} from "@/components/reference/FirmsPricingTrustFooter";
import { WordRevealHeading } from "@/components/reference/primitives";
import { useI18n } from "@/lib/i18n";

export default function SecurityPage() {
  const { locale } = useI18n();
  const bn = locale === "bn";
  return (
    <div className="min-h-screen bg-canvas text-fg">
      <SiteHeader />
      <main id="main-content">
        <section className="px-2 pb-2 sm:px-3 sm:pb-3">
          <div className="rounded-[1.75rem] bg-[linear-gradient(180deg,#EDF8BC_0%,#F4FBDA_52%,#F7FAEA_100%)] py-16 sm:rounded-[2.5rem] sm:py-24">
            <div className="mx-auto flex max-w-[78rem] flex-col items-center px-6 text-center lg:px-10">
              <p className="eyebrow eyebrow-tick text-fg-muted">
                {bn ? "নিরাপত্তা ও টেন্যান্ট সুরক্ষা" : "SECURITY & TENANT ISOLATION"}
              </p>
              <WordRevealHeading
                as="h1"
                text={
                  bn
                    ? "আইনি নথির গোপনীয়তার জন্য ডাটাবেস-স্তরের সুরক্ষা"
                    : "Legal records deserve database-enforced isolation"
                }
                className="display mt-5 max-w-4xl text-[clamp(2rem,5vw,3.8rem)]"
              />
              <p className="mt-5 max-w-2xl text-[1.0625rem] leading-relaxed text-fg-muted">
                {bn
                  ? "PostgreSQL Row-Level Security, প্রাইভেট UUID ফাইল ভল্ট, সাইনড ডাউনলোড লিংক এবং অপরিবর্তনীয় অডিট লগ।"
                  : "Organization-scoped PostgreSQL RLS, Java OOP domain invariants, private UUID storage, expiring signed links and immutable audit logs."}
              </p>
            </div>
          </div>
        </section>
        <TrustControlsSection />
        <FinalCtaSection />
      </main>
      <SiteFooter />
    </div>
  );
}
