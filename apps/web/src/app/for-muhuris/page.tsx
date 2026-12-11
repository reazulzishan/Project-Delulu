"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, CalendarDays, CheckCircle2, FileUp, Search, Smartphone, Users } from "lucide-react";
import { SiteHeader } from "@/components/reference/SiteHeader";
import { FinalCtaSection, SiteFooter } from "@/components/reference/FirmsPricingTrustFooter";
import { Reveal, SpotlightCard, WordRevealHeading } from "@/components/reference/primitives";
import { useI18n } from "@/lib/i18n";

const MUHURI_FEATURES = [
  {
    icon: CalendarDays,
    en: {
      title: "Mobile Daily Cause List (ডেইলি ডায়রি)",
      desc: "See Today's, Tomorrow's and Overdue court dates on your phone — complete with Court Name, Bench/Room and stage.",
      chip: "Daily Court Run",
    },
    bn: {
      title: "মোবাইলে ডেইলি কজ লিস্ট",
      desc: "আদালতে দাঁড়িয়েই আজ, আগামীকাল ও বকেয়া শুনানির তারিখ, এজলাস নম্বর এবং পর্যায় এক নজরে দেখুন।",
      chip: "ডেইলি ডায়রি",
    },
  },
  {
    icon: CheckCircle2,
    en: {
      title: "10-Second Post-Hearing Next Date",
      desc: "Right outside the courtroom, enter the judge's order note and next date once — the chamber diary and Advocate alerts update immediately.",
      chip: "Instant Sync",
    },
    bn: {
      title: "১০ সেকেন্ডে পরবর্তী তারিখ এন্ট্রি",
      desc: "শুনানি শেষেই আদেশ ও পরবর্তী তারিখ লিখুন — স্বয়ংক্রিয়ভাবে চেম্বারের ডায়েরি আপডেট হবে এবং অ্যাডভোকেট নোটিফিকেশন পাবেন।",
      chip: "তাৎক্ষণিক সিঙ্ক",
    },
  },
  {
    icon: FileUp,
    en: {
      title: "Simple Folder Upload to LDMS",
      desc: "Upload PDFs or mobile photos of Order Sheets, Khatians, Plaints or Vakalatnamas into clean case folders — no more lost WhatsApp photos.",
      chip: "LDMS Vault",
    },
    bn: {
      title: "ক্যাটাগরি অনুযায়ী সহজ নথি আপলোড",
      desc: "আদেশনামা, খতিয়ান, আরজি বা ওকালতনামার ছবি বা PDF নির্দিষ্ট ফোল্ডারে রাখুন — হোয়াটসঅ্যাপে আর ফাইল হারাবে না।",
      chip: "LDMS ভল্ট",
    },
  },
  {
    icon: Users,
    en: {
      title: "Clear Advocate Task Handover",
      desc: "Receive clear certified-copy, filing or stamp tasks directly from your Senior Advocate and mark them done from court.",
      chip: "Shared Workspace",
    },
    bn: {
      title: "অ্যাডভোকেটের সাথে স্পষ্ট সমন্বয়",
      desc: "সিনিয়র অ্যাডভোকেটের দেওয়া জাবেদা নকল বা দাখিলের কাজ দেখুন এবং কোর্ট থেকেই সম্পন্ন হিসেবে চিহ্নিত করুন।",
      chip: "যৌথ টাস্ক",
    },
  },
  {
    icon: Search,
    en: {
      title: "Fast Bangla Search for Deeds & Clients",
      desc: "Find any client phone number, case number, mouza or Khatian/Dag number in Bangla or English in seconds.",
      chip: "Bangla + English",
    },
    bn: {
      title: "সেকেন্ডেই মক্কেল ও খতিয়ান অনুসন্ধান",
      desc: "বাংলা বা ইংরেজিতে মক্কেলের নাম, ফোন, মামলা নম্বর বা খতিয়ান/দাগ লিখে যেকোনো ফাইল দ্রুত খুঁজে বের করুন।",
      chip: "বাংলা + ইংরেজি",
    },
  },
  {
    icon: Smartphone,
    en: {
      title: "Zero Complex Training Required",
      desc: "Written in practical Bangla and English for everyday work at District Judge Courts, CMM Courts and the High Court Division.",
      chip: "4G Court Ready",
    },
    bn: {
      title: "সহজ ভাষা, কোনো জটিল প্রশিক্ষণ নয়",
      desc: "জজ কোর্ট, সিএমএম বা হাইকোর্টে প্রতিদিনের বাস্তব কাজের ভাষায় তৈরি — ইমেইল বা ফোন চালাতে পারলেই ব্যবহার করা যায়।",
      chip: "মোবাইল বান্ধব",
    },
  },
];

export default function ForMuhurisPage() {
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
                {bn ? "মুহুরিদের জন্য নির্মিত" : "BUILT FOR MUHURIS (মুহুরি)"}
              </p>
              <WordRevealHeading
                as="h1"
                text={
                  bn
                    ? "কাগজের ডায়েরির ঝামেলা কমিয়ে প্রতিদিনের কোর্টের কাজ সহজে গুছিয়ে রাখুন"
                    : "Organize daily court filings, cause lists and handovers with less manual effort"
                }
                className="display mt-5 max-w-4xl text-[clamp(2rem,4.8vw,3.7rem)]"
              />
              <p className="mt-5 max-w-2xl text-[1.0625rem] leading-relaxed text-fg-muted">
                {bn
                  ? "সকালে কোর্টে গিয়ে তারিখ দেখা, শুনানি শেষে পরবর্তী তারিখ লেখা এবং অ্যাডভোকেটের কাছে নথি পাঠানো — সবই এখন কয়েক সেকেন্ডে।"
                  : "Built around the real courtroom rhythm of Bangladeshi muhuris — morning cause lists, post-hearing next dates, and clean document uploads."}
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Link
                  href="/login"
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-[#11140d] px-5 text-sm font-semibold text-white hover:bg-[#242a1c]"
                >
                  {bn ? "মুহুরি ওয়ার্কস্পেস খুলুন" : "Open Muhuri Workspace"}
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-lime px-5 text-sm font-semibold text-[#11140d] hover:bg-lime-dim"
                >
                  {bn ? "ডেমো দেখুন" : "Book a chambers demo"}
                  <ArrowUpRight className="size-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="py-20 sm:py-28">
          <div className="mx-auto max-w-[78rem] px-6 lg:px-10">
            <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {MUHURI_FEATURES.map((f, idx) => {
                const Icon = f.icon;
                const item = bn ? f.bn : f.en;
                return (
                  <Reveal key={f.en.title} as="li" delayMs={idx * 65} className="h-full">
                    <SpotlightCard
                      tilt
                      alpha={0.15}
                      className="r-card border border-line bg-surface/45 p-7"
                    >
                      <div className="flex h-full flex-col">
                        <div className="flex items-center justify-between gap-3">
                          <span className="grid size-10 place-items-center rounded-full bg-surface-2 text-accent">
                            <Icon className="size-5" />
                          </span>
                          <span className="cite rounded-md border border-line-2 bg-canvas px-2 py-1 text-accent">
                            {item.chip}
                          </span>
                        </div>
                        <h2 className="display-sm mt-6 text-xl">{item.title}</h2>
                        <p className="mt-3 text-sm leading-relaxed text-fg-muted">{item.desc}</p>
                      </div>
                    </SpotlightCard>
                  </Reveal>
                );
              })}
            </ul>
          </div>
        </section>

        <FinalCtaSection />
      </main>
      <SiteFooter />
    </div>
  );
}
