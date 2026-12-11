"use client";

import React, { useEffect, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { toBengaliDigits } from "@/content/referenceCopy";

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

export function NothighorLogoMark({
  className = "h-[1.6rem] w-[1.6rem]",
  monochrome = false,
}: {
  className?: string;
  monochrome?: boolean;
}) {
  const accentColor = monochrome ? "currentColor" : "var(--color-accent)";
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true" focusable="false">
      {/* Architectural N pillars & diagonal */}
      <path
        d="M9.5 33.5V7.5L30.5 32.5V6.5"
        stroke="currentColor"
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Legal balance cross-beam & anchor nodes */}
      <path d="M3.5 20.5H36.5" stroke={accentColor} strokeWidth="3.1" strokeLinecap="round" />
      <circle cx="3.8" cy="20.5" r="3.2" fill={accentColor} />
      <circle cx="36.2" cy="20.5" r="3.2" fill={accentColor} />
    </svg>
  );
}

export function LanguageSwitchPill({ dark = false }: { dark?: boolean }) {
  const { locale, setLocale } = useI18n();

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      setLocale(locale === "en" ? "bn" : "en");
    }
  };

  return (
    <div
      role="radiogroup"
      aria-label="Switch language"
      onKeyDown={onKeyDown}
      className={`inline-flex items-center rounded-full border p-0.5 ${
        dark ? "border-line-2 bg-surface/70" : "border-line-2 bg-surface/70"
      }`}
    >
      <button
        type="button"
        role="radio"
        aria-checked={locale === "en"}
        aria-label="English"
        tabIndex={locale === "en" ? 0 : -1}
        onClick={() => setLocale("en")}
        className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
          locale === "en" ? "bg-lime text-[#11140d]" : "text-fg-muted hover:text-fg"
        }`}
      >
        EN
      </button>
      <button
        type="button"
        role="radio"
        aria-checked={locale === "bn"}
        aria-label="বাংলা"
        tabIndex={locale === "bn" ? 0 : -1}
        onClick={() => setLocale("bn")}
        className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
          locale === "bn" ? "bg-lime text-[#11140d]" : "text-fg-muted hover:text-fg"
        }`}
      >
        বাং
      </button>
    </div>
  );
}

export function WordRevealHeading({
  as: Tag = "h2",
  text,
  className = "",
}: {
  as?: "h1" | "h2" | "h3";
  text: string;
  className?: string;
}) {
  const ref = useRef<HTMLHeadingElement | null>(null);
  const reduced = usePrefersReducedMotion();
  const [hydrated, setHydrated] = useState(false);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (reduced) {
      setVisible(true);
      return;
    }
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.92) {
      setHydrated(true);
      setVisible(true);
      return;
    }
    setHydrated(true);
    setVisible(false);
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduced, text]);

  const words = text.split(/\s+/).filter(Boolean);

  return (
    <Tag ref={ref} aria-label={text} className={className}>
      {words.map((word, idx) => (
        <React.Fragment key={`${word}-${idx}`}>
          <span
            aria-hidden="true"
            className="inline-block overflow-hidden pb-[0.34em] align-bottom -mb-[0.34em]"
          >
            <span
              className="inline-block"
              style={
                !hydrated || reduced
                  ? undefined
                  : {
                      opacity: visible ? 1 : 0,
                      filter: visible ? "blur(0px)" : "blur(6px)",
                      transform: visible ? "translate3d(0,0,0)" : "translate3d(0,115%,0)",
                      transition: `transform 760ms cubic-bezier(0.22, 1, 0.36, 1) ${idx * 42}ms, opacity 680ms cubic-bezier(0.22, 1, 0.36, 1) ${idx * 42}ms, filter 680ms cubic-bezier(0.22, 1, 0.36, 1) ${idx * 42}ms`,
                    }
              }
            >
              {word}
            </span>
          </span>
          {idx < words.length - 1 ? " " : null}
        </React.Fragment>
      ))}
    </Tag>
  );
}

export function Reveal({
  children,
  className = "",
  delayMs = 0,
  as: Tag = "div",
}: {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
  as?: "div" | "li" | "article";
}) {
  const ref = useRef<HTMLElement | null>(null);
  const reduced = usePrefersReducedMotion();
  const [hydrated, setHydrated] = useState(false);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (reduced) {
      setVisible(true);
      return;
    }
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.94) {
      setHydrated(true);
      setVisible(true);
      return;
    }
    setHydrated(true);
    setVisible(false);
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.14 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduced]);

  const Component = Tag as React.ElementType;

  return (
    <Component
      ref={ref}
      data-reveal=""
      className={className}
      style={
        !hydrated || reduced
          ? undefined
          : {
              opacity: visible ? 1 : 0,
              transform: visible ? "translate3d(0,0,0)" : "translate3d(0,18px,0)",
              transition: `opacity 640ms cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms, transform 640ms cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms`,
            }
      }
    >
      {children}
    </Component>
  );
}

export function SpotlightCard({
  children,
  className = "",
  tilt = false,
  alpha = 0.16,
}: {
  children: React.ReactNode;
  className?: string;
  tilt?: boolean;
  alpha?: number;
}) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const reduced = usePrefersReducedMotion();
  const [spot, setSpot] = useState<{ x: number; y: number; o: number; rx: number; ry: number }>({
    x: 0,
    y: 0,
    o: 0,
    rx: 0,
    ry: 0,
  });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reduced || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const px = x / rect.width - 0.5;
    const py = y / rect.height - 0.5;
    setSpot({
      x,
      y,
      o: 1,
      rx: tilt ? -py * 3.2 : 0,
      ry: tilt ? px * 3.2 : 0,
    });
  };

  const handleLeave = () => {
    setSpot((prev) => ({ ...prev, o: 0, rx: 0, ry: 0 }));
  };

  return (
    <div
      className="h-full"
      style={
        tilt && !reduced
          ? {
              transform: `perspective(900px) rotateX(${spot.rx}deg) rotateY(${spot.ry}deg)`,
              transition: spot.o ? "transform 90ms linear" : "transform 320ms cubic-bezier(0.22, 1, 0.36, 1)",
            }
          : undefined
      }
    >
      <div
        ref={cardRef}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        className={`group relative h-full overflow-hidden ${className}`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: spot.o,
            background: `radial-gradient(420px circle at ${spot.x}px ${spot.y}px, rgb(205 244 71 / ${alpha}), transparent 70%)`,
          }}
        />
        <div className="relative h-full">{children}</div>
      </div>
    </div>
  );
}

export function CountUpStat({
  target,
  suffix = "",
  formatCommas = false,
  bnDigits = false,
}: {
  target: number;
  suffix?: string;
  formatCommas?: boolean;
  bnDigits?: boolean;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const reduced = usePrefersReducedMotion();
  const [val, setVal] = useState<number>(target);
  const startedRef = useRef(false);

  useEffect(() => {
    if (reduced) {
      setVal(target);
      return;
    }
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !startedRef.current) {
          startedRef.current = true;
          const duration = 1650;
          const start = performance.now();
          setVal(0);
          const tick = (now: number) => {
            const p = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - p, 3);
            setVal(Math.round(eased * target));
            if (p < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
          io.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [target, reduced]);

  const formatted = formatCommas ? val.toLocaleString("en-US") : String(val);
  const displayNum = bnDigits ? toBengaliDigits(formatted) : formatted;

  return (
    <span ref={ref} className="tabular-nums">
      {displayNum}
      {suffix}
    </span>
  );
}
