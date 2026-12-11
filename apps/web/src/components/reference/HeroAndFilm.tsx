"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  FileText,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Quote,
  Sparkles,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { getCopy, type HeroCardItem } from "@/content/referenceCopy";
import { NothighorLogoMark, Reveal, usePrefersReducedMotion, WordRevealHeading } from "./primitives";

function HeroCardInner({ card }: { card: HeroCardItem }) {
  const themeClass =
    card.theme === "lime"
      ? "fill-lime shadow-[0_18px_50px_-18px_rgba(120,150,20,0.45)]"
      : card.theme === "ink"
      ? "fill-ink shadow-[0_18px_50px_-18px_rgba(17,20,13,0.5)]"
      : "bg-white text-[#11140d] shadow-[0_18px_50px_-18px_rgba(17,20,13,0.28)]";

  const badgeClass =
    card.theme === "lime" ? "bg-[#11140d] text-[#cdf447]" : "bg-surface text-accent";

  const Icon =
    card.icon === "sparkles"
      ? Sparkles
      : card.icon === "check"
      ? Check
      : card.icon === "alert"
      ? AlertTriangle
      : card.icon === "calendar"
      ? CalendarDays
      : FileText;

  return (
    <div className={`r-card h-full p-4 sm:p-5 ${themeClass}`}>
      <div className="flex items-center gap-2">
        <span className={`grid size-6 shrink-0 place-items-center rounded-full ${badgeClass}`}>
          <Icon className="size-3" aria-hidden="true" />
        </span>
        <span className="cite truncate opacity-70">{card.label}</span>
      </div>
      <p className={`mt-3 leading-snug ${card.bodyIsCite ? "cite text-accent" : "text-[0.8125rem]"}`}>
        {card.body}
      </p>
      {card.footer ? (
        <p className="mt-3 border-t border-line pt-3 text-2xs opacity-70">{card.footer}</p>
      ) : null}
    </div>
  );
}

export function HeroSection() {
  const { locale } = useI18n();
  const copy = getCopy(locale).hero;
  const reduced = usePrefersReducedMotion();
  const [scrollY, setScrollY] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (reduced) return;
    const onScroll = () => {
      if (window.scrollY < 900) setScrollY(window.scrollY);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [reduced]);

  return (
    <section className="px-2 pb-2 sm:px-3 sm:pb-3">
      <div className="relative flex min-h-[calc(100svh-5rem)] flex-col justify-center overflow-hidden rounded-[1.75rem] bg-[linear-gradient(180deg,#EDF8BC_0%,#F4FBDA_42%,#F7FAEA_100%)] py-[clamp(1.5rem,4vh,3.5rem)] sm:min-h-[calc(100svh-5.25rem)] sm:rounded-[2.5rem]">
        <div className="relative mx-auto w-full max-w-[78rem] px-6 lg:px-10">
          <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
            <p className="eyebrow eyebrow-tick text-fg-muted">{copy.eyebrow}</p>

            <h1
              aria-label={copy.fullH1}
              className="display mt-[clamp(1rem,2.5vh,1.75rem)] text-[clamp(2rem,5.4vw,4.15rem)]"
            >
              <span aria-hidden="true" className="text-fg">
                {copy.h1Lead.map((word, idx) => (
                  <React.Fragment key={`${word}-${idx}`}>
                    <span className="inline-block overflow-hidden pb-[0.34em] align-bottom -mb-[0.34em]">
                      <span
                        className="word-rise inline-block"
                        style={{ animationDelay: `${idx * 0.045}s` }}
                      >
                        {word}
                      </span>
                    </span>{" "}
                  </React.Fragment>
                ))}
              </span>

              <span
                aria-hidden="true"
                className="relative mx-[0.1em] inline-grid size-[0.95em] translate-y-[0.1em] place-items-center rounded-full bg-lime align-baseline shadow-[0_8px_22px_-6px_rgba(120,150,20,0.7)] ring-1 ring-[#11140d]/10"
              >
                <NothighorLogoMark monochrome className="size-[0.58em] text-[#11140d]" />
              </span>{" "}

              <span aria-hidden="true" className="text-fg-muted">
                {copy.h1Muted.map((word, idx) => (
                  <React.Fragment key={`${word}-${idx}`}>
                    <span className="inline-block overflow-hidden pb-[0.34em] align-bottom -mb-[0.34em]">
                      <span
                        className="word-rise inline-block"
                        style={{ animationDelay: `${0.18 + idx * 0.045}s` }}
                      >
                        {word}
                      </span>
                    </span>
                    {idx < copy.h1Muted.length - 1 ? " " : null}
                  </React.Fragment>
                ))}
              </span>
            </h1>

            <p
              className="mt-[clamp(0.75rem,2.5vh,1.75rem)] max-w-md text-[0.9375rem] leading-relaxed text-fg-muted sm:max-w-2xl sm:text-[1.125rem]"
              style={
                !mounted || reduced
                  ? undefined
                  : {
                      animation: "0.6s cubic-bezier(0.22, 1, 0.36, 1) 0.25s both word-rise",
                    }
              }
            >
              {copy.subcopy}
            </p>

            <div className="mt-[clamp(1rem,3vh,2.25rem)] flex flex-wrap items-center justify-center gap-3">
              <Link
                href={copy.primaryHref}
                className="group inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#11140d] px-5 text-[0.9375rem] font-semibold whitespace-nowrap text-white transition-[background-color,color,border-color,transform,box-shadow] duration-200 hover:-translate-y-px hover:bg-[#242a1c] active:translate-y-px"
              >
                {copy.primaryCta}
              </Link>
              <Link
                href={copy.secondaryHref}
                className="group inline-flex h-11 items-center justify-center gap-2 rounded-full bg-lime px-5 text-[0.9375rem] font-semibold whitespace-nowrap text-[#11140d] transition-[background-color,color,border-color,transform,box-shadow] duration-200 hover:-translate-y-px hover:bg-lime-dim active:translate-y-px"
              >
                {copy.secondaryCta}
                <ArrowUpRight
                  className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>

            <p className="mt-[clamp(0.75rem,2vh,1.5rem)] flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-sm text-fg-muted">
              <span>{copy.microLeft}</span>
              <span aria-hidden="true" className="text-line-2">
                /
              </span>
              <span className="opacity-80">{copy.microRight}</span>
            </p>
          </div>
        </div>

        {/* Tablet & Mobile Horizontal Snap Strip (<1024px) */}
        <div className="mt-[clamp(1.25rem,3vh,3rem)] lg:hidden">
          <ul className="flex snap-x snap-mandatory gap-3 overflow-x-auto px-6 pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {copy.cards.map((card) => (
              <li key={card.id} className="w-[15rem] shrink-0 snap-center">
                <HeroCardInner card={card} />
              </li>
            ))}
          </ul>
        </div>

        {/* Desktop 5-Card Fanned Arc (>=1024px) */}
        <div
          aria-hidden="true"
          className="pointer-events-none relative mx-auto mt-[clamp(2rem,5vh,3.5rem)] hidden h-[clamp(7.5rem,15vh,11.25rem)] w-full max-w-[74rem] px-6 lg:block"
        >
          {copy.cards.map((card, idx) => {
            const parallaxOffset = reduced ? 0 : card.parallaxBase + scrollY * 0.14;
            return (
              <div
                key={card.id}
                className="absolute w-[15.5rem]"
                style={{
                  left: card.left,
                  top: card.top,
                  zIndex: card.zIndex,
                  transform: `translate3d(0, ${parallaxOffset}px, 0)`,
                  transition: mounted && !reduced ? "transform 120ms linear" : undefined,
                }}
              >
                <div
                  className="animate-float"
                  style={
                    {
                      "--float-dur": card.floatDur,
                      "--float-delay": card.floatDelay,
                      "--float-dist": card.floatDist,
                      animationDelay: `${idx * 0.08}s`,
                    } as React.CSSProperties
                  }
                >
                  <div style={{ transform: `rotate(${card.rotate}deg)` }}>
                    <HeroCardInner card={card} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

interface FilmScene {
  startPct: number;
  endPct: number;
  eyebrow: string;
  headline: string;
  subline: string;
  caption: string;
  mode: "what" | "documents" | "citation" | "bilingual";
}

const FILM_SCENES_EN: FilmScene[] = [
  {
    startPct: 0,
    endPct: 25,
    eyebrow: "Chamber Architecture",
    headline: "Advocates, Muhuris and case files connected in one OS.",
    subline: "Court filings, daily cause lists, versioned LDMS documents and Bangla OCR working from one chamber record.",
    caption: "Nothighor unifies intake, court-date tracking and LDMS document control for Bangladesh law chambers.",
    mode: "what",
  },
  {
    startPct: 25,
    endPct: 52,
    eyebrow: "11-Table LDMS Vault",
    headline: "Saf Kabala deeds, Khatians and Order Sheets indexed page by page.",
    subline: "Immutable originals, SHA-256 checksums and independent Processing, Review and Lifecycle states.",
    caption: "Every uploaded PDF or mobile scan gets private UUID storage and Advocate sign-off tracking.",
    mode: "documents",
  },
  {
    startPct: 52,
    endPct: 78,
    eyebrow: "Bangla BLDI Verification",
    headline: "Page-cited extractions — zero silent edits to your case diary.",
    subline: "BLDI flags the discrepancy between Registered Deed #4412 (2019) and disputed Mutation Case #1924 (2024).",
    caption: "Click any extracted Khatian, Dag or hearing date to inspect the exact highlighted Bangla page.",
    mode: "citation",
  },
  {
    startPct: 78,
    endPct: 100.1,
    eyebrow: "Daily Cause List & Handover",
    headline: "Log post-hearing next dates at court in ten seconds.",
    subline: "3rd Joint District Judge, Dhaka · Artha Rin Adalat No. 3 · High Court Division Bench 11.",
    caption: "Muhuri enters the next date once — the case diary, prep tasks and Advocate alerts update instantly.",
    mode: "bilingual",
  },
];

const FILM_SCENES_BN: FilmScene[] = [
  {
    startPct: 0,
    endPct: 25,
    eyebrow: "চেম্বার অপারেটিং সিস্টেম",
    headline: "আইনজীবী, মুহুরি ও মামলার সব নথি একটি সংযুক্ত প্ল্যাটফর্মে।",
    subline: "ডেইলি কজ লিস্ট, সংস্করণযুক্ত LDMS ভল্ট এবং বাংলা ওসিআর একই চেম্বার রেকর্ড থেকে পরিচালিত।",
    caption: "Nothighor বাংলাদেশের ল চেম্বারের মামলা, দলিল ও আদালতের তারিখ এক সূত্রে যুক্ত করে।",
    mode: "what",
  },
  {
    startPct: 25,
    endPct: 52,
    eyebrow: "১১-টেবিল LDMS ভল্ট",
    headline: "সাফ কবলা দলিল, খতিয়ান ও আদেশনামা পৃষ্ঠা ধরে সূচিবদ্ধ।",
    subline: "অপরিবর্তনীয় মূল ফাইল, SHA-256 চেকসাম এবং স্বতন্ত্র Processing, Review ও Lifecycle অবস্থা।",
    caption: "প্রতিটি PDF বা মোবাইলে তোলা স্ক্যান প্রাইভেট ভল্টে সংরক্ষিত হয় এবং অ্যাডভোকেট অনুমোদনের কিউতে যায়।",
    mode: "documents",
  },
  {
    startPct: 52,
    endPct: 78,
    eyebrow: "BLDI পৃষ্ঠা-উদ্ধৃত যাচাই",
    headline: "প্রতিটি তথ্যে মূল পৃষ্ঠার সূত্র — অনুমোদন ছাড়া কিছুই পাল্টায় না।",
    subline: "২০১৯-এর রেজিস্ট্রিকৃত দলিল (#৪৪১২) ও নামজারি খতিয়ানের অসামঞ্জস্য তাৎক্ষণিক চিহ্নিত।",
    caption: "যেকোনো খতিয়ান, দাগ বা তারিখে ক্লিক করলেই স্ক্যান করা বাংলা পৃষ্ঠার হাইলাইট করা অংশ খুলে যায়।",
    mode: "citation",
  },
  {
    startPct: 78,
    endPct: 100.1,
    eyebrow: "ডেইলি কজ লিস্ট ও সমন্বয়",
    headline: "আদালতে দাঁড়িয়ে দশ সেকেন্ডেই পরবর্তী তারিখ এন্ট্রি।",
    subline: "৩য় যুগ্ম জেলা জজ, ঢাকা · অর্থ ঋণ আদালত নং ৩ · হাইকোর্ট বিভাগ।",
    caption: "মুহুরি একবার পরবর্তী তারিখ লিখলেই চেম্বারের ডায়েরি ও প্রস্তুতি কাজ স্বয়ংক্রিয়ভাবে আপডেট হয়।",
    mode: "bilingual",
  },
];

function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${rem < 10 ? "0" : ""}${rem}`;
}

export function FilmSection() {
  const { locale } = useI18n();
  const copy = getCopy(locale).film;
  const reduced = usePrefersReducedMotion();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const duration = copy.durationSec;
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [currentTime, setCurrentTime] = useState(8);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const autoStartedRef = useRef(false);

  useEffect(() => {
    if (reduced) return;
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting && !autoStartedRef.current) {
          autoStartedRef.current = true;
          setPlaying(true);
        } else if (!entry.isIntersecting && autoStartedRef.current) {
          setPlaying(false);
        }
      },
      { threshold: 0.45 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduced]);

  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setCurrentTime((prev) => {
        const next = prev + dt;
        return next >= duration ? 0 : next;
      });
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [playing, duration]);

  const playSubtleTone = () => {
    try {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = audioCtxRef.current ?? new AudioCtx();
      audioCtxRef.current = ctx;
      if (ctx.state === "suspended") ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(440, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(554.37, ctx.currentTime + 0.14);
      gain.gain.setValueAtTime(0.035, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    } catch {
      // Ignore audio permission restrictions
    }
  };

  const toggleSound = () => {
    setMuted((prev) => {
      const nextMuted = !prev;
      if (!nextMuted) {
        playSubtleTone();
        if (!playing) setPlaying(true);
      }
      return nextMuted;
    });
  };

  const toggleFullscreen = async () => {
    const el = containerRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore fullscreen restrictions
    }
  };

  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  const progressPct = Math.min(100, Math.max(0, (currentTime / duration) * 100));
  const scenes = locale === "bn" ? FILM_SCENES_BN : FILM_SCENES_EN;
  const activeScene =
    scenes.find((s) => progressPct >= s.startPct && progressPct < s.endPct) ?? scenes[0];

  return (
    <section id="film" className="tint relative border-t border-line bg-canvas py-20 sm:py-28">
      <div className="mx-auto w-full max-w-[78rem] px-6 lg:px-10">
        <div className="flex flex-col items-center gap-5 text-center">
          <p className="eyebrow eyebrow-tick text-fg-muted">{copy.eyebrow}</p>
          <WordRevealHeading
            as="h2"
            text={copy.h2}
            className="display max-w-4xl text-[clamp(2rem,4.6vw,3.4rem)]"
          />
          <p className="max-w-2xl text-[1.0625rem] leading-relaxed text-fg-muted">{copy.subcopy}</p>
        </div>

        <div className="mt-10">
          <Reveal>
            <div className="relative mx-auto max-w-[62rem]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 -top-10 -bottom-16 -z-10 opacity-70"
                style={{
                  background: "radial-gradient(78% 58% at 50% 45%, rgb(205 244 71 / 0.18), transparent 72%)",
                }}
              />

              <div
                ref={containerRef}
                className="film group relative overflow-hidden border border-line-2 bg-[#101309] r-card-lg shadow-[0_2px_4px_-2px_rgba(17,20,13,0.2),0_40px_90px_-30px_rgba(17,20,13,0.45)]"
              >
                <div
                  onClick={() => setPlaying((p) => !p)}
                  className="panel-dark relative flex aspect-video w-full cursor-pointer flex-col justify-between overflow-hidden bg-[#101309] px-5 pt-6 pb-16 sm:px-12 sm:pt-10 sm:pb-20"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        "radial-gradient(60% 75% at 50% 15%, rgba(205, 244, 71, 0.09), transparent 70%)",
                    }}
                  />

                  <div className="relative mx-auto flex max-w-2xl flex-col items-center text-center">
                    <p className="eyebrow eyebrow-tick text-[#98a086]">{activeScene.eyebrow}</p>
                    <h3 className="display mt-2.5 text-[clamp(1.1rem,2.4vw,2rem)] text-[#f4f5ef]">
                      {activeScene.headline}
                    </h3>
                    <p className="mt-2 hidden max-w-xl text-xs leading-relaxed text-[#98a086] sm:block sm:text-sm">
                      {activeScene.subline}
                    </p>
                    <p className="eyebrow mt-2 hidden text-[10px] text-[#98a086]/65 md:block">
                      NOTHIGHOR · BANGLADESH LEGAL OPERATING SYSTEM
                    </p>
                  </div>

                  <div className="relative mx-auto my-auto hidden w-full max-w-3xl sm:block">
                    {activeScene.mode === "what" ? (
                      <div className="grid grid-cols-[1fr_auto_auto_auto_1fr] items-center gap-3">
                        <div className="flex flex-col gap-2.5">
                          <div className="rounded-xl border border-[#2b331f] bg-[#161b0f] p-3.5 text-left">
                            <p className="eyebrow text-[10px] text-[#98a086]">MUHURI AT COURT</p>
                            <p className="display-sm mt-1 text-sm text-[#f4f5ef]">Cause list &amp; scans</p>
                            <p className="mt-1 text-xs text-[#98a086]">
                              Order sheets, next dates and land parchas uploaded from mobile.
                            </p>
                          </div>
                          <div className="rounded-xl border border-[#2b331f] bg-[#161b0f] p-3.5 text-left">
                            <p className="eyebrow text-[10px] text-[#98a086]">ADVOCATE AT CHAMBERS</p>
                            <p className="display-sm mt-1 text-sm text-[#f4f5ef]">Drafts &amp; review</p>
                            <p className="mt-1 text-xs text-[#98a086]">
                              Plaints, notices and LDMS v1 → v3 approval sign-off.
                            </p>
                          </div>
                        </div>

                        <span className="cite text-[#98a086]">→</span>

                        <div className="grid size-24 place-items-center rounded-full border border-[#3a442c] bg-[#191e11] text-center shadow-[0_0_40px_-12px_rgba(205,244,71,0.3)]">
                          <div>
                            <p className="display-sm text-xs text-[#f4f5ef]">
                              Nothi<span className="text-[#cdf447]">ghor</span>
                            </p>
                            <p className="eyebrow mt-1 text-[9px] text-[#98a086]">CHAMBER CORE</p>
                          </div>
                        </div>

                        <span className="cite text-[#98a086]">→</span>

                        <div className="rounded-xl border border-[#3a442c] bg-[#161b0f] p-4 text-left">
                          <p className="eyebrow text-[10px] text-[#cdf447]">VERIFIED RECORD</p>
                          <p className="display-sm mt-1 text-sm text-[#f4f5ef]">Connected matter file</p>
                          <div className="mt-2.5 flex flex-wrap gap-1.5">
                            {["LDMS Vault", "Bangla OCR", "Next Dates", "Audit Log"].map((c) => (
                              <span
                                key={c}
                                className="cite rounded border border-[#2b331f] bg-[#191e11] px-2 py-0.5 text-[11px] text-[#cdf447]"
                              >
                                {c}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    ) : null}

                    {activeScene.mode === "documents" ? (
                      <div className="grid grid-cols-3 gap-3">
                        {[
                          { name: "Saf_Kabala_Deed_4412.pdf", pages: "12 pages", tag: "VERIFIED · v1" },
                          { name: "Order_Sheet_14_Oct.pdf", pages: "3 pages", tag: "VERIFIED · v1" },
                          { name: "Plaint_Title_Suit_v3.pdf", pages: "16 pages", tag: "VERIFIED · v3" },
                        ].map((doc) => (
                          <div
                            key={doc.name}
                            className="rounded-xl border border-[#2b331f] bg-[#161b0f] p-4 text-left"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="cite text-[#98a086]">{doc.pages}</span>
                              <span className="inline-flex items-center gap-1 rounded border border-[#cdf447]/30 bg-[#cdf447]/10 px-1.5 py-0.5 text-[10px] text-[#cdf447]">
                                • BLDI OCR
                              </span>
                            </div>
                            <p className="display-sm mt-2 truncate text-xs text-[#f4f5ef]">{doc.name}</p>
                            <p className="cite mt-2 text-[11px] text-[#98a086]">{doc.tag}</p>
                          </div>
                        ))}
                      </div>
                    ) : null}

                    {activeScene.mode === "citation" ? (
                      <div className="grid grid-cols-2 gap-3 text-left">
                        <div className="rounded-xl border border-[#2b331f] bg-[#161b0f] p-4">
                          <p className="eyebrow text-[10px] text-[#e8834a]">• TITLE DISCREPANCY FLAGGED</p>
                          <p className="mt-2 text-xs leading-relaxed text-[#f4f5ef]">
                            2024 mutation cites unregistered bainapatra; 2019 Saf Kabala Deed transferred Dag 614 earlier.
                          </p>
                          <div className="mt-3 flex gap-2">
                            <span className="cite rounded border border-[#3a442c] bg-[#191e11] px-2 py-0.5 text-[#cdf447]">
                              Saf_Kabala_Deed_4412.pdf p.3
                            </span>
                          </div>
                        </div>
                        <div className="rounded-xl border border-[#3a442c] bg-[#191e11] p-4">
                          <p className="cite text-[11px] text-[#cdf447]">Page 3 · Cited Bangla Schedule</p>
                          <p className="mt-2 text-xs leading-relaxed text-[#98a086]">
                            <span className="rounded bg-[#cdf447] px-1 text-[#11140d]">
                              আর.এস. খতিয়ান নং ৪১৮ এবং মহানগর জরিপ খতিয়ান নং ৮০৯ — দাগ নং ৬১৪
                            </span>{" "}
                            জমির পরিমাণ ৮.৫০ অযুতাংশ।
                          </p>
                        </div>
                      </div>
                    ) : null}

                    {activeScene.mode === "bilingual" ? (
                      <div className="grid grid-cols-2 gap-3 text-left">
                        <div className="rounded-xl border border-[#2b331f] bg-[#cdf447] p-4 text-[#11140d]">
                          <p className="cite text-[11px] opacity-75">Muhuri Court Update</p>
                          <p className="mt-2 text-sm font-medium">
                            স্বত্ব মামলা ১১৮/২০২৬ — পরবর্তী তারিখ ২৪ নভেম্বর (চূড়ান্ত শুনানি)
                          </p>
                        </div>
                        <div className="rounded-xl border border-[#3a442c] bg-[#161b0f] p-4">
                          <p className="cite text-[11px] text-[#cdf447]">3rd Joint District Judge, Dhaka</p>
                          <p className="mt-2 text-xs leading-relaxed text-[#f4f5ef]">
                            Status quo maintained · Prep task assigned to collect certified Namjari parcha before 20 Nov.
                          </p>
                        </div>
                      </div>
                    ) : null}
                  </div>

                  <div className="relative mx-auto max-w-xl text-center">
                    <p className="inline-block rounded-lg bg-[#101309]/85 px-3.5 py-1.5 text-xs leading-snug text-[#f4f5ef]/90 ring-1 ring-white/10 sm:text-sm">
                      {activeScene.caption}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  aria-label={playing ? "Pause the film" : "Play the film"}
                  onClick={() => setPlaying((p) => !p)}
                  className={`absolute inset-0 grid place-items-center transition-opacity duration-300 ${
                    playing ? "pointer-events-none opacity-0" : "opacity-100"
                  }`}
                >
                  <span className="lime-glow grid size-16 place-items-center rounded-full bg-lime text-[#11140d] transition-transform duration-300 group-hover:scale-105 sm:size-20">
                    <Play className="ml-1 size-7 fill-current sm:size-8" aria-hidden="true" />
                  </span>
                </button>

                {playing && muted ? (
                  <button
                    type="button"
                    onClick={toggleSound}
                    className="absolute top-4 right-4 grid place-items-center"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 animate-ping rounded-full bg-lime/30"
                    />
                    <span className="relative flex items-center gap-2.5 rounded-full border border-lime/60 bg-[#11140d]/85 px-4 py-2 text-[#f4f5ef] backdrop-blur-md transition-colors hover:bg-[#11140d] sm:px-5 sm:py-2.5">
                      <VolumeX className="size-4 text-lime" aria-hidden="true" />
                      <span className="eyebrow">{copy.tapForSound}</span>
                    </span>
                  </button>
                ) : null}

                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#11140d]/95 via-[#11140d]/60 to-transparent px-4 pt-8 pb-3 sm:px-5">
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={0.1}
                    aria-label="Seek through the walkthrough"
                    className="scrub"
                    value={progressPct}
                    onChange={(e) => {
                      const pct = Number(e.target.value);
                      setCurrentTime((pct / 100) * duration);
                    }}
                    style={{ "--p": `${progressPct}%` } as React.CSSProperties}
                  />
                  <div className="mt-1 flex items-center gap-3">
                    <button
                      type="button"
                      aria-label={playing ? "Pause" : "Play"}
                      onClick={() => setPlaying((p) => !p)}
                      className="grid size-9 shrink-0 place-items-center rounded-full text-[#f4f5ef] transition-colors hover:bg-[#f4f5ef]/12"
                    >
                      {playing ? (
                        <Pause className="size-4 fill-current" aria-hidden="true" />
                      ) : (
                        <Play className="ml-0.5 size-4 fill-current" aria-hidden="true" />
                      )}
                    </button>

                    <button
                      type="button"
                      aria-label={muted ? "Turn sound on" : "Mute sound"}
                      aria-pressed={!muted}
                      onClick={toggleSound}
                      className="grid size-9 shrink-0 place-items-center rounded-full text-[#f4f5ef] transition-colors hover:bg-[#f4f5ef]/12"
                    >
                      {muted ? (
                        <VolumeX className="size-4" aria-hidden="true" />
                      ) : (
                        <Volume2 className="size-4 text-lime" aria-hidden="true" />
                      )}
                    </button>

                    <p className="cite tabular-nums text-[#98a086]">
                      {formatTime(currentTime)}{" "}
                      <span className="opacity-50">/ {formatTime(duration)}</span>
                    </p>

                    <button
                      type="button"
                      aria-label={isFullscreen ? "Exit full screen" : "Full screen"}
                      onClick={toggleFullscreen}
                      className="ml-auto grid size-9 shrink-0 place-items-center rounded-full text-[#f4f5ef] transition-colors hover:bg-[#f4f5ef]/12"
                    >
                      {isFullscreen ? (
                        <Minimize2 className="size-4" aria-hidden="true" />
                      ) : (
                        <Maximize2 className="size-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              <p className="mt-5 text-center text-sm text-fg-muted">{copy.captionNote}</p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export function FilmExplainedAndTrustSection() {
  const { locale } = useI18n();
  const copy = getCopy(locale).filmExplained;

  return (
    <section id="film-explained" className="relative border-t border-line bg-canvas py-20 sm:py-28">
      <div className="mx-auto w-full max-w-[78rem] px-6 lg:px-10">
        <div className="flex flex-col items-center gap-5 text-center">
          <p className="eyebrow eyebrow-tick text-fg-muted">{copy.eyebrow}</p>
          <WordRevealHeading
            as="h2"
            text={copy.h2}
            className="display max-w-4xl text-[clamp(2rem,4.6vw,3.4rem)]"
          />
          <p className="max-w-2xl text-[1.0625rem] leading-relaxed text-fg-muted">{copy.subcopy}</p>
        </div>

        <div className="mt-14 grid gap-px overflow-hidden rounded-[1.25rem] border border-line bg-line sm:mt-16 lg:grid-cols-2">
          {copy.cards.map((card, idx) => (
            <Reveal
              key={card.num}
              delayMs={idx * 65}
              className="flex flex-col bg-canvas p-8 sm:p-10"
            >
              <div className="flex items-baseline gap-4">
                <span className="display text-2xl leading-none tabular-nums text-accent">{card.num}</span>
                <h3 className="display text-2xl leading-tight sm:text-[1.75rem]">{card.title}</h3>
              </div>
              <p className="mt-5 text-[1.0625rem] leading-relaxed text-fg-muted">{card.body}</p>
              <ul className="mt-auto flex flex-wrap gap-2 pt-7">
                {card.chips.map((chip) => (
                  <li
                    key={chip}
                    className="rounded-full border border-line bg-surface px-3 py-1.5 text-[0.8125rem] text-fg/80"
                  >
                    {chip}
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>

        <Reveal delayMs={120} className="mt-6">
          <div className="panel-dark relative overflow-hidden rounded-[1.25rem] bg-canvas p-8 sm:p-12">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-72"
              style={{
                background:
                  "radial-gradient(60% 110% at 20% 0%, rgb(205 244 71 / 0.12), transparent 64%)",
              }}
            />

            <div className="relative grid gap-10 lg:grid-cols-[1.35fr_1fr] lg:gap-16">
              <div>
                <p className="eyebrow text-fg-muted">{copy.trust.eyebrow}</p>
                <p className="display mt-5 flex gap-4 text-[1.75rem] leading-tight sm:text-[2.125rem]">
                  <Quote className="mt-1.5 size-6 shrink-0 text-accent sm:size-7" aria-hidden="true" />
                  <span>{copy.trust.headline}</span>
                </p>
                <p className="mt-6 max-w-2xl text-[1.0625rem] leading-relaxed text-fg-muted">
                  {copy.trust.body}
                </p>
                <div className="mt-9">
                  <Link
                    href={copy.trust.ctaHref}
                    className="group inline-flex h-11 items-center justify-center gap-2 rounded-full bg-lime px-5 text-[0.9375rem] font-semibold whitespace-nowrap text-[#11140d] transition-[background-color,color,border-color,transform,box-shadow] duration-200 hover:-translate-y-px hover:bg-lime-dim active:translate-y-px"
                  >
                    {copy.trust.cta}
                    <ArrowUpRight
                      className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                </div>
              </div>

              <dl className="flex flex-col justify-center gap-7 border-line lg:border-l lg:pl-16">
                {copy.trust.stats.map((st) => (
                  <div key={st.label}>
                    <dt className="display text-4xl leading-none text-accent sm:text-[2.75rem]">
                      {st.value}
                    </dt>
                    <dd className="mt-2.5 text-sm leading-relaxed text-fg-muted">{st.label}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </Reveal>

        <p className="mt-8 flex items-start gap-3 text-sm leading-relaxed text-fg-muted">
          <ArrowRight className="mt-1 size-4 shrink-0 text-accent" aria-hidden="true" />
          <span>{copy.disclaimer}</span>
        </p>
      </div>
    </section>
  );
}

export function CorpusMarqueeSection() {
  const { locale } = useI18n();
  const copy = getCopy(locale).marquee;

  return (
    <section
      className="border-y border-line bg-surface/40 py-7"
      aria-label={copy.eyebrow}
    >
      <p className="eyebrow mx-auto mb-6 w-full max-w-[78rem] px-6 text-fg-muted lg:px-10">
        {copy.eyebrow}
      </p>

      <div
        className="relative flex overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]"
        style={{ "--marquee-duration": "76s" } as React.CSSProperties}
      >
        <div className="animate-marquee flex items-center">
          <ul className="flex shrink-0 items-center">
            {copy.items.map((item) => (
              <li
                key={item.name}
                className="flex shrink-0 items-center gap-3 border-r border-line px-7"
              >
                <span className="text-sm whitespace-nowrap text-fg/75">{item.name}</span>
                <span className="cite whitespace-nowrap text-accent/55">{item.cite}</span>
              </li>
            ))}
          </ul>
          <ul aria-hidden="true" className="flex shrink-0 items-center">
            {copy.items.map((item) => (
              <li
                key={`dup-${item.name}`}
                className="flex shrink-0 items-center gap-3 border-r border-line px-7"
              >
                <span className="text-sm whitespace-nowrap text-fg/75">{item.name}</span>
                <span className="cite whitespace-nowrap text-accent/55">{item.cite}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
