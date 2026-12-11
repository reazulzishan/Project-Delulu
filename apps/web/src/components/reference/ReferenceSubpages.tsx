"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  FileText,
  Folder,
  LayoutDashboard,
  Settings,
  Sparkles,
  Users,
} from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { WORKSPACE_DOCUMENTS } from "@/content/referenceCopy";
import { SiteHeader } from "./SiteHeader";
import {
  FaqSection,
  FinalCtaSection,
  ForLawFirmsSection,
  PracticeAreasSection,
  PricingSection,
  SiteFooter,
  TrustControlsSection,
} from "./FirmsPricingTrustFooter";
import {
  CapabilitiesSection,
  CaseIntelligenceSection,
  WorkspaceTourSection,
} from "./CapabilitiesAndWorkspace";
import { FilmSection } from "./HeroAndFilm";
import { Reveal, WordRevealHeading } from "./primitives";

function SubpageHero({
  eyebrow,
  h1,
  subcopy,
}: {
  eyebrow: string;
  h1: string;
  subcopy: string;
}) {
  return (
    <section className="px-2 pb-2 sm:px-3 sm:pb-3">
      <div className="rounded-[1.75rem] bg-[linear-gradient(180deg,#EDF8BC_0%,#F4FBDA_52%,#F7FAEA_100%)] py-16 sm:rounded-[2.5rem] sm:py-24">
        <div className="mx-auto flex max-w-[78rem] flex-col items-center px-6 text-center lg:px-10">
          <p className="eyebrow eyebrow-tick text-fg-muted">{eyebrow}</p>
          <WordRevealHeading
            as="h1"
            text={h1}
            className="display mt-5 max-w-4xl text-[clamp(2rem,5vw,3.8rem)]"
          />
          <p className="mt-5 max-w-2xl text-[1.0625rem] leading-relaxed text-fg-muted">{subcopy}</p>
        </div>
      </div>
    </section>
  );
}

export function FeaturesSubpage() {
  const { locale } = useI18n();
  const bn = locale === "bn";
  return (
    <div className="min-h-screen bg-canvas text-fg">
      <SiteHeader />
      <main id="main-content">
        <SubpageHero
          eyebrow={bn ? "প্রোডাক্ট মডিউল" : "PLATFORM ARCHITECTURE"}
          h1={bn ? "নথিঘর-এর প্রতিটি মডিউল, বিস্তারিতভাবে" : "Every Nothighor module, connected"}
          subcopy={
            bn
              ? "কেস ম্যানেজমেন্ট, ১১-টেবিল LDMS ভল্ট, ডেইলি কজ লিস্ট, অ্যাডভোকেট–মুহুরি টাস্ক এবং বাংলা BLDI ওসিআর।"
              : "Case management, 11-table LDMS document vault, daily cause lists, Advocate–Muhuri task handovers and Bangla BLDI intelligence."
          }
        />
        <CapabilitiesSection />
        <CaseIntelligenceSection />
        <WorkspaceTourSection />
        <FinalCtaSection />
      </main>
      <SiteFooter />
    </div>
  );
}

export function UseCasesSubpage() {
  const { locale } = useI18n();
  const bn = locale === "bn";
  return (
    <div className="min-h-screen bg-canvas text-fg">
      <SiteHeader />
      <main id="main-content">
        <SubpageHero
          eyebrow={bn ? "মামলার ক্ষেত্র" : "PRACTICE DOCKETS"}
          h1={
            bn
              ? "বাংলাদেশের আদালতের প্রধান মামলা ও ওয়ার্কফ্লো"
              : "Bangladesh court dockets and chamber workflows"
          }
          subcopy={
            bn
              ? "ভূমি ও খতিয়ান যাচাই থেকে অর্থ ঋণ ও ১৩৮ ধারার চেক ডিজঅনার মামলা পর্যন্ত।"
              : "From land title & Khatian chain verification to Artha Rin recovery and s.138 cheque dishonour."
          }
        />
        <PracticeAreasSection />
        <FinalCtaSection />
      </main>
      <SiteFooter />
    </div>
  );
}

export function ForLawFirmsSubpage() {
  const { locale } = useI18n();
  const bn = locale === "bn";
  return (
    <div className="min-h-screen bg-canvas text-fg">
      <SiteHeader />
      <main id="main-content">
        <SubpageHero
          eyebrow={bn ? "ল চেম্বারের জন্য" : "FOR LAW CHAMBERS"}
          h1={bn ? "পার্টনার, অ্যাসোসিয়েট ও মুহুরির একীভূত চেম্বার" : "Multi-role operations for Bangladesh law chambers"}
          subcopy={
            bn
              ? "ভূমিকাভিত্তিক অ্যাক্সেস, PostgreSQL RLS সুরক্ষা, দলিল অনুমোদন এবং অপরিবর্তনীয় অডিট ট্রেইল।"
              : "Role-scoped RBAC, PostgreSQL tenant isolation, Advocate document sign-off queues, and immutable audit trails."
          }
        />
        <ForLawFirmsSection />
        <TrustControlsSection />
        <PricingSection />
        <FinalCtaSection />
      </main>
      <SiteFooter />
    </div>
  );
}

export function PricingSubpage() {
  const { locale } = useI18n();
  const bn = locale === "bn";
  return (
    <div className="min-h-screen bg-canvas text-fg">
      <SiteHeader />
      <main id="main-content">
        <SubpageHero
          eyebrow={bn ? "মূল্য তালিকা" : "PRICING"}
          h1={
            bn
              ? "বাংলাদেশের চেম্বারের জন্য স্বচ্ছ আসন ও এআই প্ল্যান"
              : "Transparent BDT plans for solo advocates and chambers"
          }
          subcopy={
            bn
              ? "ফ্রি স্টার্টার প্ল্যান দিয়ে শুরু করুন অথবা ৩০ দিনের লাইভ চেম্বার পাইলট বুক করুন।"
              : "Start free in sixty seconds or schedule a 30-day live chamber pilot with your team."
          }
        />
        <PricingSection />
        <FaqSection />
        <FinalCtaSection />
      </main>
      <SiteFooter />
    </div>
  );
}

export function ResourcesSubpage() {
  const { locale } = useI18n();
  const bn = locale === "bn";
  const items = [
    {
      tag: "NI Act 1881, s.138",
      title: bn ? "চেক প্রত্যাখ্যানের বিধিবদ্ধ নোটিশ ও সময়সীমা তালিকা" : "Dishonoured cheque statutory notice & limitation checklist",
      desc: bn
        ? "৩০ দিনের নোটিশ, ৩০ দিনের পরিশোধ সময় এবং ১ মাসের সি.আর. মামলা দায়েরের হিসাব।"
        : "30-day notice window, 30-day payment grace period and 1-month C.R. complaint filing tracker.",
    },
    {
      tag: "LDMS Land Vault",
      title: bn ? "সিএস → এসএ → আরএস → বিএস খতিয়ান ও দলিল যাচাই নোট" : "CS → SA → RS → BS Khatian & Saf Kabala chain checklist",
      desc: bn
        ? "রেজিস্ট্রেশন আইন ১৯০৮-এর ১৭ ধারা ও নামজারি পর্চার ধারাবাহিকতা মিলিয়ে দেখার গাইড।"
        : "Pre-filing checklist cross-checking registered deeds against AC (Land) Namjari mutation records.",
    },
    {
      tag: "Java 4-Pillar OOP Backend",
      title: bn ? "মাল্টি-টেন্যান্ট জাভা ওওপি আর্কিটেকচার ও RLS গাইড" : "Nothighor Java OOP & Multi-Tenant Security Reference",
      desc: bn
        ? "Encapsulation, Abstraction, Inheritance ও Polymorphism ভিত্তিক ব্যাকএন্ড ডিজাইন।"
        : "How Nothighor enforces tenant isolation, 3-state LDMS invariants and role polymorphism in Java.",
    },
  ];
  return (
    <div className="min-h-screen bg-canvas text-fg">
      <SiteHeader />
      <main id="main-content">
        <SubpageHero
          eyebrow={bn ? "রিসোর্স" : "RESOURCES"}
          h1={
            bn
              ? "বাংলাদেশি চেম্বার প্র্যাকটিস ও টেমপ্লেট গাইড"
              : "Checklists and guides for Bangladeshi chamber workflows"
          }
          subcopy={
            bn
              ? "ব্যবহারিক চেকলিস্ট, তামাদির হিসাব এবং দলিল যাচাইয়ের কাঠামো।"
              : "Practical checklists, statutory limitation notes and LDMS document organization guides."
          }
        />
        <section className="py-20 sm:py-28">
          <div className="mx-auto grid max-w-[78rem] gap-4 px-6 md:grid-cols-3 lg:px-10">
            {items.map((it, i) => (
              <Reveal
                key={it.title}
                delayMs={i * 70}
                className="flex flex-col r-card border border-line bg-surface/40 p-7"
              >
                <span className="cite w-fit rounded-md border border-line-2 bg-surface px-2 py-1 text-accent">
                  {it.tag}
                </span>
                <h2 className="display-sm mt-5 text-xl">{it.title}</h2>
                <p className="mt-3 text-sm leading-relaxed text-fg-muted">{it.desc}</p>
              </Reveal>
            ))}
          </div>
        </section>
        <FinalCtaSection />
      </main>
      <SiteFooter />
    </div>
  );
}

export function DemoSubpage() {
  const { locale } = useI18n();
  const bn = locale === "bn";
  return (
    <div className="min-h-screen bg-canvas text-fg">
      <SiteHeader />
      <main id="main-content">
        <SubpageHero
          eyebrow={bn ? "প্রোডাক্ট প্রিভিউ" : "PRODUCT WALKTHROUGH"}
          h1={bn ? "নথিঘর ওয়ার্কস্পেস দেখতে যেমন" : "Inside the Nothighor chamber workspace"}
          subcopy={
            bn
              ? "ইন্টারেক্টিভ ওভারভিউ এবং পৃষ্ঠা-উদ্ধৃত বাংলা দলিল বিশ্লেষণ প্রিভিউ।"
              : "Watch the interactive walkthrough and explore every module of the chamber operating system."
          }
        />
        <FilmSection />
        <WorkspaceTourSection />
        <FinalCtaSection />
      </main>
      <SiteFooter />
    </div>
  );
}

export function AboutSubpage() {
  const { locale } = useI18n();
  const bn = locale === "bn";
  return (
    <div className="min-h-screen bg-canvas text-fg">
      <SiteHeader />
      <main id="main-content">
        <SubpageHero
          eyebrow={bn ? "আমাদের সম্পর্কে" : "ABOUT NOTHIGHOR"}
          h1={bn ? "বাংলাদেশের আদালত ও চেম্বারের বাস্তবতার জন্য নির্মিত" : "Engineered in Dhaka for Bangladesh's legal ecosystem"}
          subcopy={
            bn
              ? "অ্যাডভোকেট ও মুহুরিদের প্রতিদিনের সমন্বয়, বাংলা দলিল ও কঠোর গোপনীয়তার কথা মাথায় রেখে তৈরি।"
              : "Built around the real collaboration between Advocates and Muhuris, bilingual court records, and strict chamber confidentiality."
          }
        />
        <TrustControlsSection />
        <FinalCtaSection />
      </main>
      <SiteFooter />
    </div>
  );
}

export function ContactSubpage() {
  const { locale } = useI18n();
  const bn = locale === "bn";
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    name: "",
    firm: "",
    email: "",
    role: "Chambers / Law firm",
    message: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) return;
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-canvas text-fg">
      <SiteHeader />
      <main id="main-content">
        <SubpageHero
          eyebrow={bn ? "যোগাযোগ ও ডেমো" : "CONTACT & DEMO"}
          h1={
            bn
              ? "আপনার চেম্বারের জন্য লাইভ ডেমো বুক করুন"
              : "Book a Nothighor walkthrough for your chamber"
          }
          subcopy={
            bn
              ? "৩০ দিনের চেম্বার পাইলট বা যেকোনো প্রশ্নের জন্য নিচের ফর্মটি পূরণ করুন অথবা লিখুন hello@nothighor.bd ঠিকানায়।"
              : "Schedule a 30-day pilot on a live docket, or write directly to hello@nothighor.bd."
          }
        />

        <section className="py-20 sm:py-24">
          <div className="mx-auto grid max-w-[78rem] gap-12 px-6 lg:grid-cols-[1fr_1.15fr] lg:px-10">
            <div>
              <p className="eyebrow eyebrow-tick text-fg-muted">
                {bn ? "চেম্বার পাইলট" : "CHAMBERS ONBOARDING"}
              </p>
              <h2 className="display mt-4 text-3xl sm:text-4xl">
                {bn ? "৩০ দিন, আপনার চেম্বারের বাস্তব ফাইল" : "Thirty days on a real chamber workflow"}
              </h2>
              <p className="mt-4 leading-relaxed text-fg-muted">
                {bn
                  ? "আপনার অ্যাডভোকেট ও মুহুরিদের জন্য আলাদা রোল সেটআপ, কজ লিস্ট এবং বাংলা দলিল ওসিআর অনবোর্ডিং।"
                  : "We provision your isolated chamber workspace, configure Advocate and Muhuri roles, and test BLDI OCR on your scanned deeds."}
              </p>
              <ul className="mt-8 flex flex-col gap-3 text-sm text-fg/85">
                {[
                  bn ? "ঢাকা ও চট্টগ্রামে সরাসরি বা অনলাইন অনবোর্ডিং" : "In-person (Dhaka) or remote chambers onboarding",
                  bn ? "বাংলা ও ইংরেজি দলিল ওসিআর এবং LDMS ভল্ট সেটআপ" : "Bangla & English OCR + 11-table LDMS vault setup",
                  bn ? "ইমেইল: hello@nothighor.bd" : "Direct email: hello@nothighor.bd",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2.5">
                    <Check className="size-4 text-accent" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="r-card border border-line bg-surface/40 p-7 sm:p-10">
              {submitted ? (
                <div className="py-8 text-center">
                  <span className="mx-auto grid size-12 place-items-center rounded-full bg-lime text-[#11140d]">
                    <Check className="size-6" aria-hidden="true" />
                  </span>
                  <h3 className="display mt-5 text-2xl">
                    {bn ? "আপনার ডেমো অনুরোধ গ্রহণ করা হয়েছে" : "Nothighor demo request received"}
                  </h3>
                  <p className="mt-3 text-sm text-fg-muted">
                    {bn
                      ? "আমাদের অনবোর্ডিং টিম শীঘ্রই আপনার সাথে যোগাযোগ করবে।"
                      : "Our Dhaka onboarding team will reach out shortly to set up your chamber walkthrough."}
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                  <div>
                    <label htmlFor="contact-name" className="label-text">
                      {bn ? "আপনার নাম" : "Full name"} *
                    </label>
                    <input
                      id="contact-name"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder={bn ? "অ্যাডভোকেট / মুহুরি..." : "Advocate / Chamber Partner / Muhuri..."}
                      className="input-field"
                    />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contact-firm" className="label-text">
                        {bn ? "চেম্বার বা বার অ্যাসোসিয়েশন" : "Chambers / Bar Association"}
                      </label>
                      <input
                        id="contact-firm"
                        value={form.firm}
                        onChange={(e) => setForm({ ...form, firm: e.target.value })}
                        placeholder="Dhaka Bar / Supreme Court Bar"
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label htmlFor="contact-email" className="label-text">
                        {bn ? "ইমেইল" : "Work email"} *
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        placeholder="advocate@chamber.bd"
                        className="input-field"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="contact-msg" className="label-text">
                      {bn ? "আপনার চেম্বারের প্রধান প্রয়োজন কোনটি?" : "Which chamber workflows would you like to focus on?"}
                    </label>
                    <textarea
                      id="contact-msg"
                      rows={4}
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      placeholder={
                        bn
                          ? "ডেইলি কজ লিস্ট, বাংলা দলিল ওসিআর, LDMS ভল্ট অথবা অ্যাডভোকেট–মুহুরি সমন্বয়..."
                          : "Daily cause list, scanned Bangla land deeds, LDMS version control, Advocate–Muhuri handover..."
                      }
                      className="input-field"
                    />
                  </div>
                  <button
                    type="submit"
                    className="mt-2 inline-flex h-11 items-center justify-center rounded-full bg-lime px-6 text-sm font-semibold text-[#11140d] transition-colors hover:bg-lime-dim"
                  >
                    {bn ? "ডেমো বুক করুন" : "Book a chambers demo"}
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

export function InteractiveDashboardPreviewPage() {
  const { locale } = useI18n();
  const [tab, setTab] = useState<"dashboard" | "cases" | "documents" | "analysis">("dashboard");

  return (
    <div className="min-h-screen bg-surface text-fg">
      <SiteHeader />
      <main id="main-content" className="mx-auto max-w-[78rem] px-6 py-10 lg:px-10">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="eyebrow eyebrow-tick text-fg-muted">NOTHIGHOR SANDBOX PREVIEW</p>
            <h1 className="display mt-2 text-3xl sm:text-4xl">Akter &amp; Rahman Chambers</h1>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/login"
              className="inline-flex h-10 items-center gap-2 rounded-full bg-lime px-4 text-sm font-semibold text-[#11140d] hover:bg-lime-dim"
            >
              {locale === "bn" ? "লাইভ চেম্বার অ্যাকাউন্টে সাইন ইন" : "Sign in to live chamber workspace"}
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="card-raise overflow-hidden rounded-2xl border border-line bg-canvas">
          <div className="flex flex-col md:flex-row">
            <aside className="flex shrink-0 gap-1 overflow-x-auto border-b border-line bg-surface p-3 md:w-52 md:flex-col md:border-r md:border-b-0">
              {[
                { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
                { id: "cases", label: "Cases", icon: Folder },
                { id: "documents", label: "LDMS Vault", icon: FileText },
                { id: "analysis", label: "BLDI Brief", icon: Sparkles },
              ].map((it) => {
                const Icon = it.icon;
                const active = tab === it.id;
                return (
                  <button
                    key={it.id}
                    type="button"
                    onClick={() => setTab(it.id as typeof tab)}
                    className={`relative flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-xs transition-colors ${
                      active ? "bg-canvas font-medium text-fg" : "text-fg-muted hover:text-fg"
                    }`}
                  >
                    {active ? (
                      <span className="absolute top-1/2 left-0 hidden h-4 w-0.5 -translate-y-1/2 rounded-full bg-lime md:block" />
                    ) : null}
                    <Icon className={`size-4 ${active ? "text-accent" : "text-fg-muted"}`} />
                    <span>{it.label}</span>
                  </button>
                );
              })}
              <div className="mt-auto hidden pt-6 md:block">
                <span className="flex items-center gap-2.5 px-3 py-2 text-xs text-fg-muted">
                  <Users className="size-4" /> Clients (29)
                </span>
                <span className="flex items-center gap-2.5 px-3 py-2 text-xs text-fg-muted">
                  <Settings className="size-4" /> Chamber RBAC
                </span>
              </div>
            </aside>

            <div className="flex-1 p-6">
              {tab === "dashboard" ? (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                    {[
                      { k: "Active cases", v: "38" },
                      { k: "Today's hearings", v: "6" },
                      { k: "LDMS files", v: "194" },
                      { k: "Awaiting sign-off", v: "4" },
                      { k: "Muhuri tasks", v: "7" },
                    ].map((s) => (
                      <div key={s.k} className="rounded-xl border border-line bg-surface/35 p-4">
                        <p className="text-xs text-fg-muted">{s.k}</p>
                        <p className="display mt-2 text-3xl tabular-nums">{s.v}</p>
                      </div>
                    ))}
                  </div>
                  <div className="rounded-xl border border-line">
                    <div className="border-b border-line px-4 py-3">
                      <h2 className="display-sm text-sm">Today&apos;s chamber cause list</h2>
                    </div>
                    <div className="divide-y divide-line">
                      {[
                        {
                          t: "Title Suit No. 118/2026 — Meghna Holdings v. Habibur Rahman",
                          s: "3rd Joint District Judge, Dhaka · Next date 24 Nov (P.H.)",
                          st: "Active",
                          pr: "High",
                        },
                        {
                          t: "Artha Rin Suit No. 214/2026 — Sonali Bank PLC",
                          s: "Artha Rin Adalat No. 3, Dhaka · Written Statement Review",
                          st: "Pending Sign-Off",
                          pr: "High",
                        },
                        {
                          t: "C.R. Case No. 892/2026 — s.138 NI Act",
                          s: "CMM Court, Dhaka · Summons Return",
                          st: "Active",
                          pr: "Normal",
                        },
                      ].map((c) => (
                        <div
                          key={c.t}
                          onClick={() => setTab("cases")}
                          className="flex cursor-pointer flex-wrap items-center justify-between gap-2 px-4 py-3.5 hover:bg-surface/60"
                        >
                          <div>
                            <p className="text-sm font-medium">{c.t}</p>
                            <p className="text-xs text-fg-muted">{c.s}</p>
                          </div>
                          <div className="flex gap-1.5">
                            <span className="rounded-md border border-accent/30 bg-accent/8 px-2 py-0.5 text-xs text-accent">
                              • {c.st}
                            </span>
                            <span className="rounded-md border border-flag/30 bg-flag/8 px-2 py-0.5 text-xs text-flag">
                              {c.pr}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : null}

              {tab === "cases" ? (
                <div className="space-y-4">
                  <h2 className="display-sm text-xl">Title Suit No. 118/2026 — Meghna Holdings Ltd.</h2>
                  <p className="text-sm text-fg-muted">
                    3rd Joint District Judge, Dhaka · Advocate: Farhana Akter · Muhuri: Kamal Uddin
                  </p>
                  <button
                    type="button"
                    onClick={() => setTab("analysis")}
                    className="inline-flex h-9 items-center gap-2 rounded-full bg-lime px-4 text-xs font-semibold text-[#11140d]"
                  >
                    <Sparkles className="size-3.5" /> View BLDI Case Brief
                  </button>
                </div>
              ) : null}

              {tab === "documents" ? (
                <div className="space-y-3">
                  <h2 className="display-sm text-lg">LDMS Case Document Vault (6)</h2>
                  <div className="divide-y divide-line rounded-xl border border-line">
                    {WORKSPACE_DOCUMENTS.map((d) => (
                      <div key={d.id} className="flex items-center justify-between px-4 py-3 text-sm">
                        <div>
                          <p className="font-medium">{d.name}</p>
                          <p className="text-xs text-fg-muted">
                            {d.type} · {d.pages} pages · {d.passagesCount} passages
                          </p>
                        </div>
                        <span className="cite rounded-md border border-accent/30 bg-accent/8 px-2 py-1 text-accent">
                          • {d.reviewStatus}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              {tab === "analysis" ? (
                <div className="space-y-4">
                  <div className="rounded-xl border border-line bg-surface/40 p-4">
                    <p className="eyebrow eyebrow-tick text-fg-muted">BLDI SUMMARY · 125 PASSAGES INDEXED</p>
                    <p className="mt-2 text-sm leading-relaxed">
                      Registered Saf Kabala Deed No. 4412/2019 (p.3) establishes transfer of 8.50
                      decimals in Dag 614 (RS Khatian 418) on 18.08.2019, pre-dating Defendant&apos;s
                      disputed Namjari Mutation Case No. 1924/2024-25.
                    </p>
                  </div>
                  <div className="relative overflow-hidden rounded-xl border border-line p-4 pl-5">
                    <span className="absolute inset-y-0 left-0 w-1 bg-flag" />
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="size-4 text-flag" />
                      <p className="display-sm text-sm">Chain-of-Title Conflict Flagged for Advocate Review</p>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-fg-muted">
                      Sources: Saf_Kabala_Deed_4412.pdf p.3 · Namjari_Khatian_Dispute.pdf p.1 · Order_Sheet_14_Oct.pdf p.2
                    </p>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

export function LegalSubpage({ slug }: { slug: string }) {
  const { locale } = useI18n();
  const bn = locale === "bn";
  const titles: Record<string, { en: string; bn: string; bodyEn: string; bodyBn: string }> = {
    terms: {
      en: "Terms of Service",
      bn: "ব্যবহারের শর্তাবলি",
      bodyEn:
        "Nothighor provides chamber practice management, LDMS document control, court-date tracking and Bangla document intelligence software. Every AI extraction or summary requires verification by a qualified Advocate before filing or reliance.",
      bodyBn:
        "Nothighor চেম্বার ব্যবস্থাপনা, LDMS দলিল ভল্ট, কজ লিস্ট ও বাংলা দলিল বিশ্লেষণের সফটওয়্যার প্রদান করে। প্রতিটি এআই আউটপুট দাখিল বা ব্যবহারের আগে যোগ্য আইনজীবীর যাচাই আবশ্যক।",
    },
    privacy: {
      en: "Privacy & Data Isolation Policy",
      bn: "গোপনীয়তা ও তথ্য সুরক্ষা নীতি",
      bodyEn:
        "All chamber records and uploaded legal documents are strictly isolated by organization_id via PostgreSQL Row-Level Security and stored in private encrypted buckets without public links.",
      bodyBn:
        "আপলোড করা সব দলিল ও মামলার তথ্য PostgreSQL Row-Level Security দ্বারা প্রতিটি চেম্বারের নিজস্ব সীমানায় সুরক্ষিত থাকে এবং পাবলিক লিংকবিহীন প্রাইভেট বাকেটে সংরক্ষিত হয়।",
    },
    disclaimer: {
      en: "Legal Technology Disclaimer",
      bn: "আইনগত দাবিত্যাগ",
      bodyEn:
        "Nothighor is a legal technology software platform, not a law firm. It does not practise law, does not provide legal advice, and creates no lawyer–client relationship. For legal advice, consult an Advocate enrolled with the Bangladesh Bar Council.",
      bodyBn:
        "Nothighor একটি আইনি প্রযুক্তি প্ল্যাটফর্ম, কোনো ল ফার্ম নয়। এটি আইনি পরামর্শ প্রদান করে না এবং কোনো আইনজীবী–মক্কেল সম্পর্ক তৈরি করে না। আইনি পরামর্শের জন্য বাংলাদেশ বার কাউন্সিলে তালিকাভুক্ত আইনজীবীর পরামর্শ নিন।",
    },
  };
  const entry = titles[slug] ?? titles.disclaimer;

  return (
    <div className="min-h-screen bg-canvas text-fg">
      <SiteHeader />
      <main id="main-content">
        <SubpageHero
          eyebrow={bn ? "আইনগত নীতি" : "LEGAL & GOVERNANCE"}
          h1={bn ? entry.bn : entry.en}
          subcopy={bn ? entry.bodyBn : entry.bodyEn}
        />
      </main>
      <SiteFooter />
    </div>
  );
}
