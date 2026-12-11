"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  EyeOff,
  FileText,
  FileWarning,
  Folder,
  Gavel,
  Globe,
  LayoutDashboard,
  Settings,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { useI18n } from "@/lib/i18n";
import {
  getCopy,
  WORKSPACE_DOCUMENTS,
  type WorkspaceDocument,
} from "@/content/referenceCopy";
import { Reveal, usePrefersReducedMotion, WordRevealHeading } from "./primitives";

export function TheGapSection() {
  const { locale } = useI18n();
  const copy = getCopy(locale).gap;

  const getIcon = (name: string) => {
    if (name === "globe") return Globe;
    if (name === "gavel") return Gavel;
    if (name === "fileWarning") return FileWarning;
    return EyeOff;
  };

  return (
    <section className="tint relative border-t border-line bg-canvas py-20 sm:py-28">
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

        <ul className="mt-14 grid gap-4 sm:grid-cols-2">
          {copy.cards.map((card, idx) => {
            const Icon = getIcon(card.icon);
            return (
              <Reveal
                key={card.title}
                as="li"
                delayMs={idx * 70}
                className="r-card border border-line bg-surface/40 p-8 sm:p-10"
              >
                <Icon className="size-6 text-accent" aria-hidden="true" />
                <h3 className="mt-6 text-xl leading-snug font-medium">{card.title}</h3>
                <p className="mt-3 leading-relaxed text-fg-muted">{card.body}</p>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

export function CapabilitiesSection() {
  const { locale } = useI18n();
  const copy = getCopy(locale).capabilities;
  const reduced = usePrefersReducedMotion();
  const [activeIdx, setActiveIdx] = useState(0);
  const [animKey, setAnimKey] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const selectTab = (idx: number, focus = false) => {
    setActiveIdx(idx);
    setAnimKey((k) => k + 1);
    if (focus) {
      requestAnimationFrame(() => tabRefs.current[idx]?.focus());
    }
  };

  const onTabKeyDown = (e: React.KeyboardEvent, idx: number) => {
    const count = copy.tabs.length;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      selectTab((idx + 1) % count, true);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      selectTab((idx - 1 + count) % count, true);
    } else if (e.key === "Home") {
      e.preventDefault();
      selectTab(0, true);
    } else if (e.key === "End") {
      e.preventDefault();
      selectTab(count - 1, true);
    }
  };

  const activeTab = copy.tabs[activeIdx] ?? copy.tabs[0];

  return (
    <section id="capabilities" className="relative border-t border-line bg-canvas py-20 sm:py-28">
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

        <div className="mt-14">
          <div
            role="tablist"
            aria-label="Capabilities"
            className="flex flex-nowrap gap-2 overflow-x-auto border-b border-line pb-4 [scrollbar-width:none] sm:flex-wrap [&::-webkit-scrollbar]:hidden"
          >
            {copy.tabs.map((tab, idx) => {
              const selected = idx === activeIdx;
              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`tab-${tab.id}`}
                  aria-selected={selected}
                  aria-controls={`panel-${tab.id}`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => selectTab(idx)}
                  onKeyDown={(e) => onTabKeyDown(e, idx)}
                  className={`shrink-0 rounded-full px-4 py-2.5 text-sm font-medium transition-colors ${
                    selected
                      ? "bg-lime text-[#11140d]"
                      : "border border-line-2 text-fg-muted hover:border-accent/40 hover:text-fg"
                  }`}
                >
                  {tab.tabLabel}
                </button>
              );
            })}
          </div>

          <div
            key={`${activeTab.id}-${animKey}`}
            role="tabpanel"
            id={`panel-${activeTab.id}`}
            aria-labelledby={`tab-${activeTab.id}`}
            tabIndex={0}
            className="pt-12 focus-visible:outline-none"
            style={
              reduced
                ? undefined
                : {
                    animation: "280ms cubic-bezier(0.22, 1, 0.36, 1) both panel-fade-up",
                  }
            }
          >
            <style>{`@keyframes panel-fade-up{0%{opacity:0;transform:translate3d(0,8px,0)}100%{opacity:1;transform:translate3d(0,0,0)}}`}</style>
            <div className="grid gap-12 lg:grid-cols-[1fr_1fr] lg:gap-16">
              <div>
                <h3 className="display max-w-lg text-[clamp(1.6rem,3vw,2.4rem)]">{activeTab.h3}</h3>
                <p className="mt-5 max-w-lg leading-relaxed text-fg-muted">{activeTab.body}</p>
                <ul className="mt-8 flex flex-col gap-4">
                  {activeTab.bullets.map((b) => (
                    <li key={b} className="flex gap-3 text-[0.9375rem] text-fg/85">
                      <Check className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <figure className="overflow-hidden rounded-xl border border-line-2 bg-surface/70">
                <figcaption className="flex items-center justify-between gap-4 border-b border-line bg-surface px-4 py-3">
                  <span className="cite text-fg/80">{activeTab.figCaptionLeft}</span>
                  <span className="cite shrink-0 text-fg-muted">{activeTab.figCaptionRight}</span>
                </figcaption>

                <div className="flex flex-col gap-3.5 px-5 py-5">
                  {activeTab.steps.map((st) => (
                    <p key={st.num} className="flex gap-3 text-sm leading-relaxed text-fg/80">
                      <span className="cite mt-0.5 shrink-0 text-accent/65">{st.num}</span>
                      <span>{st.text}</span>
                    </p>
                  ))}
                </div>

                <div className="flex flex-wrap gap-2 border-t border-line px-5 py-4">
                  {activeTab.citations.map((cite) => (
                    <span
                      key={cite}
                      className="cite inline-flex items-center rounded-md border border-line-2 bg-surface px-2 py-1 leading-none text-accent"
                    >
                      {cite}
                    </span>
                  ))}
                </div>
              </figure>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function HowItWorksSection() {
  const { locale } = useI18n();
  const copy = getCopy(locale).howItWorks;

  return (
    <section className="relative border-t border-line bg-canvas py-20 sm:py-28">
      <div className="mx-auto w-full max-w-[78rem] px-6 lg:px-10">
        <div className="flex flex-col items-center gap-5 text-center">
          <p className="eyebrow eyebrow-tick text-fg-muted">{copy.eyebrow}</p>
          <WordRevealHeading
            as="h2"
            text={copy.h2}
            className="display max-w-4xl text-[clamp(2rem,4.6vw,3.4rem)]"
          />
        </div>

        <ol className="mt-14 grid gap-10 md:grid-cols-3 md:gap-8">
          {copy.steps.map((step, idx) => (
            <Reveal key={step.num} as="li" delayMs={idx * 80} className="relative">
              <div aria-hidden="true" className="mb-7 flex items-center gap-4">
                <span className="display text-4xl leading-none text-accent">{step.num}</span>
                <span className="h-px flex-1 bg-surface-2" />
              </div>
              <h3 className="text-xl leading-snug font-medium">{step.title}</h3>
              <p className="mt-3 leading-relaxed text-fg-muted">{step.body}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function CaseIntelligenceSection() {
  const { locale } = useI18n();
  const copy = getCopy(locale).caseIntel;

  return (
    <section id="case-intelligence" className="tint relative border-t border-line bg-canvas py-20 sm:py-28">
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

        <ol className="relative mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-5 lg:gap-5">
          <span
            aria-hidden="true"
            className="absolute top-[1rem] right-[10%] left-[10%] hidden h-px bg-line-2 lg:block"
          />
          {copy.steps.map((step, idx) => (
            <Reveal key={step.num} as="li" delayMs={idx * 70} className="relative">
              <span className="relative flex items-center gap-3">
                <span className="cite relative z-10 grid size-8 shrink-0 place-items-center rounded-full border border-line-2 bg-canvas text-accent">
                  {step.num}
                </span>
                <span aria-hidden="true" className="h-px flex-1 bg-line-2 lg:hidden" />
              </span>
              <h3 className="display-sm mt-5 text-[1.0625rem]">{step.title}</h3>
              <p className="mt-2.5 text-[0.9375rem] leading-relaxed text-fg-muted">{step.body}</p>
            </Reveal>
          ))}
        </ol>

        <Reveal delayMs={150}>
          <div className="mt-14 flex flex-col gap-7 rounded-3xl border border-line bg-canvas p-7 sm:p-9 lg:flex-row lg:items-center lg:justify-between lg:gap-12">
            <div>
              <p className="eyebrow eyebrow-tick text-fg-muted">{copy.returnsLabel}</p>
              <ul className="mt-5 flex flex-wrap gap-2">
                {copy.chips.map((chip) => (
                  <li
                    key={chip}
                    className="rounded-full border border-line-2 bg-surface px-3.5 py-1.5 text-sm text-fg"
                  >
                    {chip}
                  </li>
                ))}
              </ul>
            </div>

            <Link
              href={copy.ctaHref}
              className="group inline-flex h-12.5 shrink-0 items-center justify-center gap-2 rounded-full bg-lime px-7 text-base font-semibold whitespace-nowrap text-[#11140d] transition-[background-color,color,border-color,transform,box-shadow] duration-200 hover:-translate-y-px hover:bg-lime-dim active:translate-y-px"
            >
              {copy.cta}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function WorkspaceTourSection() {
  const { locale } = useI18n();
  const copy = getCopy(locale).workspace;
  const reduced = usePrefersReducedMotion();
  const [activeIdx, setActiveIdx] = useState(0);
  const [caseSubTab, setCaseSubTab] = useState("Overview");
  const [selectedSourceDoc, setSelectedSourceDoc] = useState<"saf-kabala-deed" | "mutation-khatian">(
    "saf-kabala-deed"
  );
  const [modalDoc, setModalDoc] = useState<{ doc: WorkspaceDocument; page: number } | null>(null);
  const pillRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const openDocumentModal = (docId: string, page?: number) => {
    const found = WORKSPACE_DOCUMENTS.find((d) => d.id === docId) ?? WORKSPACE_DOCUMENTS[0];
    setModalDoc({ doc: found, page: page ?? found.defaultPage });
  };

  useEffect(() => {
    if (!modalDoc) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModalDoc(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modalDoc]);

  const onPillKeyDown = (e: React.KeyboardEvent, idx: number) => {
    const count = copy.views.length;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      const next = (idx + 1) % count;
      setActiveIdx(next);
      requestAnimationFrame(() => pillRefs.current[next]?.focus());
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      const prev = (idx - 1 + count) % count;
      setActiveIdx(prev);
      requestAnimationFrame(() => pillRefs.current[prev]?.focus());
    }
  };

  const activeView = copy.views[activeIdx] ?? copy.views[0];

  const sidebarActiveMap: Record<number, string> = {
    0: "Dashboard",
    1: "Cases",
    2: "LDMS Vault",
    3: "BLDI Search",
    4: "BLDI Search",
  };
  const activeSidebar = sidebarActiveMap[activeIdx] ?? "Dashboard";

  const sidebarItems = [
    { label: "Dashboard", icon: LayoutDashboard, targetIdx: 0 },
    { label: "Cause List", icon: CalendarDays, targetIdx: 0 },
    { label: "Cases", icon: Folder, targetIdx: 1 },
    { label: "Clients", icon: Users, targetIdx: 1 },
    { label: "LDMS Vault", icon: FileText, targetIdx: 2 },
    { label: "BLDI Search", icon: Sparkles, targetIdx: 3 },
    { label: "Chamber", icon: Settings, targetIdx: 0 },
  ];

  return (
    <section id="product-tour" className="relative border-t border-line bg-canvas py-20 sm:py-28">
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

        <div
          role="tablist"
          aria-label="Nothighor workspace views"
          className="mt-12 flex flex-nowrap gap-2 overflow-x-auto pb-2 [scrollbar-width:none] sm:flex-wrap sm:pb-0 [&::-webkit-scrollbar]:hidden"
        >
          {copy.views.map((view, idx) => {
            const selected = idx === activeIdx;
            return (
              <button
                key={view.id}
                ref={(el) => {
                  pillRefs.current[idx] = el;
                }}
                type="button"
                role="tab"
                aria-selected={selected}
                tabIndex={selected ? 0 : -1}
                onClick={() => setActiveIdx(idx)}
                onKeyDown={(e) => onPillKeyDown(e, idx)}
                className={`shrink-0 rounded-full border px-4 py-2 text-sm transition-colors ${
                  selected
                    ? "border-transparent bg-[#11140d] font-medium text-[#f4f5ef]"
                    : "border-line-2 text-fg-muted hover:border-fg/30 hover:text-fg"
                }`}
              >
                {view.pill}
              </button>
            );
          })}
        </div>

        <div className="mt-8 grid gap-8 lg:mt-10 lg:grid-cols-[0.34fr_1fr] lg:items-center lg:gap-10">
          <div>
            <h3 className="display text-[clamp(1.65rem,2.8vw,2.2rem)]">{activeView.title}</h3>
            <p className="mt-3 text-[0.9375rem] leading-relaxed text-fg-muted">{activeView.caption}</p>
            <div className="mt-7">
              <Link
                href={copy.openHref}
                className="group inline-flex h-11 items-center justify-center gap-2 rounded-full bg-lime px-5 text-sm font-semibold whitespace-nowrap text-[#11140d] transition-[background-color,color,border-color,transform,box-shadow] duration-200 hover:-translate-y-px hover:bg-lime-dim active:translate-y-px"
              >
                {copy.openCta}
                <ArrowUpRight
                  className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>

          <div className="card-raise overflow-hidden rounded-2xl border border-line bg-canvas">
            <div className="flex items-center justify-between gap-3 border-b border-line bg-surface px-4 py-2.5">
              <div className="flex items-center gap-3">
                <span aria-hidden="true" className="flex gap-1.5">
                  <span className="size-2 rounded-full bg-line-2" />
                  <span className="size-2 rounded-full bg-line-2" />
                  <span className="size-2 rounded-full bg-line-2" />
                </span>
                <span className="cite truncate rounded-md border border-line-2 bg-canvas px-2.5 py-1 text-fg-muted">
                  app.nothighor.bd/dashboard
                </span>
              </div>
              <span className="cite hidden text-accent sm:inline">Akter &amp; Rahman Chambers · Dhaka</span>
            </div>

            <div className="flex min-h-[24rem]">
              <nav
                aria-label="Nothighor sidebar preview"
                className="hidden w-44 shrink-0 flex-col gap-0.5 border-r border-line bg-surface p-2.5 md:flex"
              >
                {sidebarItems.map((item) => {
                  const Icon = item.icon;
                  const active = item.label === activeSidebar;
                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => setActiveIdx(item.targetIdx)}
                      className={`relative flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                        active
                          ? "bg-canvas font-medium text-fg"
                          : "text-fg-muted hover:bg-canvas/60 hover:text-fg"
                      }`}
                    >
                      {active ? (
                        <span className="absolute top-1/2 left-0 h-4 w-0.5 -translate-y-1/2 rounded-full bg-lime" />
                      ) : null}
                      <Icon
                        className={`size-3.5 ${active ? "text-accent" : "text-fg-muted"}`}
                        aria-hidden="true"
                      />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>

              <div
                key={activeView.id}
                className="min-w-0 flex-1 overflow-x-auto p-4 sm:p-6"
                style={
                  reduced
                    ? undefined
                    : { animation: "260ms cubic-bezier(0.22, 1, 0.36, 1) both panel-fade-up" }
                }
              >
                {activeIdx === 0 ? (
                  <div className="flex flex-col gap-4">
                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
                      {[
                        { label: "Active cases", value: "38" },
                        { label: "Today's hearings", value: "6" },
                        { label: "LDMS files", value: "194" },
                        { label: "Awaiting sign-off", value: "4" },
                        { label: "Muhuri tasks", value: "7" },
                      ].map((stat) => (
                        <div
                          key={stat.label}
                          className="rounded-xl border border-line bg-canvas p-3.5"
                        >
                          <p className="text-2xs text-fg-muted">{stat.label}</p>
                          <p className="display mt-2 text-2xl tabular-nums text-fg">{stat.value}</p>
                        </div>
                      ))}
                    </div>

                    <div className="rounded-xl border border-line bg-canvas">
                      <div className="flex items-center justify-between border-b border-line px-4 py-3">
                        <p className="display-sm text-sm">Today&apos;s cause list &amp; active dockets</p>
                        <span className="cite text-fg-muted">Dhaka District &amp; High Court</span>
                      </div>
                      <ul className="divide-y divide-line">
                        {[
                          {
                            title: "Title Suit No. 118/2026 — Meghna Holdings v. Habibur Rahman",
                            sub: "3rd Joint District Judge, Dhaka · Next Date: 24 Nov (P.H.) · Muhuri: Kamal",
                            status: "Active",
                            statusTone: "olive",
                            priority: "High",
                            priorityTone: "rust",
                          },
                          {
                            title: "Artha Rin Suit No. 214/2026 — Sonali Bank PLC Recovery",
                            sub: "Artha Rin Adalat No. 3, Dhaka · Written Statement Review",
                            status: "Pending Sign-Off",
                            statusTone: "rust",
                            priority: "High",
                            priorityTone: "rust",
                          },
                          {
                            title: "C.R. Case No. 892/2026 — s.138 NI Act Dishonour",
                            sub: "CMM Court, Dhaka · Summons Return · Adv. Nusrat",
                            status: "Active",
                            statusTone: "olive",
                            priority: "Normal",
                            priorityTone: "neutral",
                          },
                        ].map((row) => (
                          <li
                            key={row.title}
                            onClick={() => setActiveIdx(1)}
                            className="flex cursor-pointer flex-wrap items-center justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-surface/60"
                          >
                            <div>
                              <p className="text-sm font-medium text-fg">{row.title}</p>
                              <p className="mt-0.5 text-xs text-fg-muted">{row.sub}</p>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <span
                                className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium ${
                                  row.statusTone === "olive"
                                    ? "border-accent/30 bg-accent/8 text-accent"
                                    : "border-flag/30 bg-flag/8 text-flag"
                                }`}
                              >
                                <span className="size-1.5 rounded-full bg-current" />
                                {row.status}
                              </span>
                              <span
                                className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${
                                  row.priorityTone === "rust"
                                    ? "border-flag/30 bg-flag/8 text-flag"
                                    : "border-line-2 bg-surface text-fg-muted"
                                }`}
                              >
                                {row.priority}
                              </span>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ) : null}

                {activeIdx === 1 ? (
                  <div className="flex flex-col gap-4">
                    <div>
                      <h4 className="display-sm text-lg">
                        Title Suit No. 118/2026 — Meghna Holdings Ltd. vs. Md. Habibur Rahman
                      </h4>
                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        <span className="rounded-md border border-line-2 bg-surface px-2 py-0.5 text-xs text-fg-muted">
                          Land &amp; Declaration
                        </span>
                        <span className="cite rounded-md border border-line-2 bg-surface px-2 py-0.5 text-fg-muted">
                          3rd Joint District Judge, Dhaka
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-md border border-accent/30 bg-accent/8 px-2 py-0.5 text-xs font-medium text-accent">
                          <span className="size-1.5 rounded-full bg-current" />
                          Peremptory Hearing: 24 Nov
                        </span>
                      </div>
                    </div>

                    <div className="flex gap-4 overflow-x-auto border-b border-line text-xs">
                      {["Overview", "Hearings", "Documents", "BLDI Brief", "Tasks & Audit"].map(
                        (sub) => {
                          const active = caseSubTab === sub;
                          return (
                            <button
                              key={sub}
                              type="button"
                              onClick={() => {
                                if (sub === "Documents") setActiveIdx(2);
                                else if (sub === "BLDI Brief") setActiveIdx(3);
                                else setCaseSubTab(sub);
                              }}
                              className={`relative shrink-0 pb-2.5 font-medium transition-colors ${
                                active ? "text-fg" : "text-fg-muted hover:text-fg"
                              }`}
                            >
                              {sub}
                              {active ? (
                                <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-lime" />
                              ) : null}
                            </button>
                          );
                        }
                      )}
                    </div>

                    <div className="rounded-xl border border-line bg-surface/40 p-4">
                      <p className="display-sm text-xs uppercase tracking-wider text-fg-muted">
                        Chamber assignment &amp; matter record
                      </p>
                      <dl className="mt-3 grid gap-3 sm:grid-cols-3">
                        {[
                          { k: "Client", v: "Meghna Holdings Ltd." },
                          { k: "Assigned Advocate", v: "Adv. Farhana Akter" },
                          { k: "Assigned Muhuri", v: "Muhuri Kamal Uddin" },
                          { k: "Property Schedule", v: "Mouza Dhanmondi · Dag 614" },
                          { k: "Suit Valuation", v: "BDT 1,45,00,000" },
                          { k: "LDMS Vault", v: "6 versioned files (125 passages)" },
                        ].map((item) => (
                          <div key={item.k} className="rounded-lg border border-line bg-canvas p-3">
                            <dt className="eyebrow text-[10px] text-fg-muted">{item.k}</dt>
                            <dd className="mt-1 text-xs font-medium text-fg">{item.v}</dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  </div>
                ) : null}

                {activeIdx === 2 ? (
                  <div className="rounded-xl border border-line bg-canvas">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
                      <div>
                        <p className="display-sm text-sm">LDMS Case Document Vault</p>
                        <p className="mt-0.5 text-xs text-fg-muted">
                          6 files stored privately · Independent OCR &amp; Advocate Review statuses.
                        </p>
                      </div>
                      <span className="cite text-accent">Click any document to inspect OCR pages</span>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[30rem] text-left text-xs">
                        <thead>
                          <tr className="border-b border-line bg-surface/60 text-2xs uppercase tracking-wider text-fg-muted">
                            <th className="px-4 py-2.5 font-medium">Document</th>
                            <th className="px-3 py-2.5 font-medium">Category</th>
                            <th className="px-3 py-2.5 font-medium">Pages</th>
                            <th className="px-3 py-2.5 font-medium">Processing</th>
                            <th className="px-4 py-2.5 font-medium">Advocate Review</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-line">
                          {WORKSPACE_DOCUMENTS.map((doc) => (
                            <tr
                              key={doc.id}
                              onClick={() => openDocumentModal(doc.id)}
                              className="cursor-pointer transition-colors hover:bg-surface/70"
                            >
                              <td className="px-4 py-2.5 font-medium text-fg">{doc.name}</td>
                              <td className="px-3 py-2.5 text-fg-muted">{doc.type}</td>
                              <td className="px-3 py-2.5 tabular-nums text-fg-muted">{doc.pages}</td>
                              <td className="px-3 py-2.5">
                                <span className="inline-flex items-center gap-1 rounded-md border border-info/30 bg-info/8 px-2 py-0.5 text-xs font-medium text-info">
                                  {doc.status}
                                </span>
                              </td>
                              <td className="px-4 py-2.5">
                                <span
                                  className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium ${
                                    doc.reviewStatus === "VERIFIED"
                                      ? "border-accent/30 bg-accent/8 text-accent"
                                      : "border-flag/30 bg-flag/8 text-flag"
                                  }`}
                                >
                                  <span className="size-1.5 rounded-full bg-current" />
                                  {doc.reviewStatus}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ) : null}

                {activeIdx === 3 ? (
                  <div className="flex flex-col gap-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Sparkles className="size-4 text-accent" aria-hidden="true" />
                        <h4 className="display-sm text-base">BLDI Bilingual Case Brief</h4>
                      </div>
                      <span className="cite rounded-md border border-line-2 bg-surface px-2.5 py-1 text-fg-muted">
                        125 passages indexed · Advocate review required
                      </span>
                    </div>

                    <div className="rounded-xl border border-line bg-surface/35 p-4">
                      <p className="eyebrow eyebrow-tick text-fg-muted">Title &amp; Order Summary</p>
                      <p className="mt-2.5 text-xs leading-relaxed text-fg">
                        Plaintiff claims title over 8.50 decimals in Mouza Dhanmondi (Dag No. 614, RS
                        Khatian 418, BS Khatian 809) vide registered Saf Kabala Deed No. 4412/2019. On
                        14.10.2026, the 3rd Joint District Judge directed status quo on possession and
                        mutation and fixed 24.11.2026 for peremptory hearing.
                      </p>
                    </div>

                    <div className="rounded-xl border border-line bg-canvas p-4">
                      <p className="eyebrow eyebrow-tick text-fg-muted">Extracted Bangla Land Schedule</p>
                      <p className="mt-2 text-xs leading-relaxed text-fg">
                        সি.এস. ১১২, এস.এ. ২৪৫, আর.এস. ৪১৮ ও মহানগর জরিপ খতিয়ান ৮০৯ — দাগ নং ৬১৪, পরিমাণ
                        ৮.৫০ অযুতাংশ (Confidence: 97.4%).
                      </p>
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <span className="eyebrow text-[10px] text-fg-muted">Citations</span>
                        <button
                          type="button"
                          onClick={() => openDocumentModal("saf-kabala-deed", 3)}
                          className="cite rounded-md border border-line-2 bg-surface px-2 py-1 text-accent transition-colors hover:border-accent"
                        >
                          Saf_Kabala_Deed_4412.pdf p.3
                        </button>
                        <button
                          type="button"
                          onClick={() => openDocumentModal("order-sheet-oct", 2)}
                          className="cite rounded-md border border-line-2 bg-surface px-2 py-1 text-accent transition-colors hover:border-accent"
                        >
                          Order_Sheet_14_Oct.pdf p.2
                        </button>
                      </div>
                    </div>

                    <div className="relative overflow-hidden rounded-xl border border-line bg-canvas p-4 pl-5">
                      <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1 bg-flag" />
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 rounded-md border border-flag/30 bg-flag/8 px-2 py-0.5 text-xs font-medium text-flag">
                          <AlertTriangle className="size-3" aria-hidden="true" />
                          Chain-of-Title Conflict
                        </span>
                        <p className="display-sm text-xs">
                          2024 Mutation Khatian relies on unregistered 2021 bainapatra post-dating 2019 sale
                        </p>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-fg-muted">
                        Defendant&apos;s Namjari Khatian No. 1204 cites an unregistered agreement dated
                        02.04.2021, whereas registered Deed No. 4412/2019 conveyed Dag 614 on 18.08.2019.
                        Muhuri task assigned to pull certified AC (Land) mutation order sheet.
                      </p>
                    </div>
                  </div>
                ) : null}

                {activeIdx === 4 ? (
                  <div className="grid gap-4 lg:grid-cols-2">
                    <div className="rounded-2xl border border-line bg-surface/35 p-4">
                      <p className="display-sm text-sm">Conflicting title &amp; mutation instruments</p>
                      <div className="mt-3 flex flex-col gap-3">
                        <div
                          onClick={() => setSelectedSourceDoc("saf-kabala-deed")}
                          className={`cursor-pointer rounded-xl border p-3.5 transition-colors ${
                            selectedSourceDoc === "saf-kabala-deed"
                              ? "border-accent/50 bg-canvas"
                              : "border-line bg-canvas/70 hover:border-line-2"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="cite text-fg">Saf_Kabala_Deed_4412.pdf</span>
                            <span className="cite text-fg-muted">p.3</span>
                          </div>
                          <p className="mt-2 text-xs leading-relaxed text-fg-muted">
                            Registered transfer of Dag 614 (8.50 decimals) under s.17 Registration Act 1908.
                          </p>
                          <div className="mt-2.5 flex items-center gap-2">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                openDocumentModal("saf-kabala-deed", 3);
                              }}
                              className="cite rounded-md border border-line-2 bg-surface px-2 py-1 text-accent hover:border-accent"
                            >
                              Open Deed p.3
                            </button>
                          </div>
                        </div>

                        <div
                          onClick={() => setSelectedSourceDoc("mutation-khatian")}
                          className={`cursor-pointer rounded-xl border p-3.5 transition-colors ${
                            selectedSourceDoc === "mutation-khatian"
                              ? "border-accent/50 bg-canvas"
                              : "border-line bg-canvas/70 hover:border-line-2"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="cite text-fg">Namjari_Khatian_Dispute.pdf</span>
                            <span className="cite text-fg-muted">p.1</span>
                          </div>
                          <p className="mt-2 text-xs leading-relaxed text-fg-muted">
                            Disputed AC (Land) mutation recording Defendant No. 1 on unregistered 2021 note.
                          </p>
                          <div className="mt-2.5 flex items-center gap-2">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                openDocumentModal("mutation-khatian", 1);
                              }}
                              className="cite rounded-md border border-line-2 bg-surface px-2 py-1 text-accent hover:border-accent"
                            >
                              Open Khatian p.1
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="overflow-hidden rounded-2xl border border-line bg-canvas">
                      <div className="flex items-center gap-2 border-b border-line px-4 py-3">
                        <span className="inline-flex items-center gap-1.5 rounded-md border border-line-2 bg-surface px-2 py-0.5 text-xs font-medium whitespace-nowrap text-fg-muted">
                          {selectedSourceDoc === "saf-kabala-deed" ? "Page 3" : "Page 1"}
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-md border border-accent/30 bg-accent/8 px-2 py-0.5 text-xs font-medium whitespace-nowrap text-accent">
                          <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
                          Cited OCR passage
                        </span>
                      </div>

                      {selectedSourceDoc === "saf-kabala-deed" ? (
                        <div className="px-4 py-4">
                          <p className="display-sm text-sm">
                            Schedule of Property — Mouza Dhanmondi, Deed No. 4412/2019
                          </p>
                          <div className="mt-3 flex flex-col gap-2.5">
                            <p className="text-xs leading-[1.75] text-fg-muted">
                              তফসিল পরিচয়: জেলা ঢাকা, থানা ধানমন্ডি, মৌজা ধানমন্ডি, জে.এল. নং ১৫।
                            </p>
                            <p className="text-xs leading-[1.75] text-fg-muted">
                              <mark className="rounded-[3px] bg-lime/55 px-0.5 text-fg [box-decoration-break:clone]">
                                সি.এস. খতিয়ান নং ১১২, এস.এ. খতিয়ান নং ২৪৫, আর.এস. খতিয়ান নং ৪১৮ এবং
                                মহানগর জরিপ খতিয়ান নং ৮০৯ — দাগ নং ৬১৪, জমির পরিমাণ ৮.৫০ অযুতাংশ।
                              </mark>
                            </p>
                          </div>
                        </div>
                      ) : (
                        <div className="px-4 py-4">
                          <p className="display-sm text-sm">
                            AC (Land) Mutation Case No. 1924/2024-25 — Disputed Entry
                          </p>
                          <div className="mt-3 flex flex-col gap-2.5">
                            <p className="text-xs leading-[1.75] text-fg-muted">
                              <mark className="rounded-[3px] bg-lime/55 px-0.5 text-fg [box-decoration-break:clone]">
                                Discrepancy flagged: Registered Saf Kabala Deed No. 4412/2019 (p.3)
                                transferred full 8.50 decimals of Dag No. 614 two years earlier on
                                18.08.2019.
                              </mark>
                            </p>
                            <p className="text-xs leading-[1.75] text-fg-muted">
                              Status: Awaiting Advocate sign-off before generating cancellation annexure.
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </div>

      {modalDoc ? (
        <div
          onClick={() => setModalDoc(null)}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#11140d]/45 p-4 backdrop-blur-sm"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={modalDoc.doc.name}
            onClick={(e) => e.stopPropagation()}
            className="relative my-auto w-full max-w-5xl rounded-2xl border border-line bg-canvas shadow-[0_24px_70px_-20px_rgba(17,20,13,0.35)] outline-none"
          >
            <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-4">
              <div className="min-w-0">
                <h2 className="display-sm text-lg">{modalDoc.doc.name}</h2>
                <p className="mt-1 text-sm leading-relaxed text-fg-muted">
                  Title Suit No. 118/2026 · {modalDoc.doc.type} · {modalDoc.doc.pages} pages ·{" "}
                  {modalDoc.doc.size}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setModalDoc(null)}
                className="grid size-8 shrink-0 place-items-center rounded-lg border border-line-2 text-fg-muted transition-colors hover:text-fg"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>

            <div className="max-h-[68vh] overflow-y-auto px-6 py-5">
              <div className="grid gap-5 md:grid-cols-[13rem_1fr]">
                <nav aria-label="Pages" className="md:border-r md:border-line md:pr-4">
                  <p className="eyebrow mb-2.5 text-fg-muted">
                    BLDI OCR · {modalDoc.doc.passagesCount} passages indexed
                  </p>
                  <ul className="flex gap-2 overflow-x-auto pb-2 md:flex-col md:overflow-visible md:pb-0">
                    {modalDoc.doc.extractedPages.map((pg) => {
                      const active = pg.page === modalDoc.page;
                      return (
                        <li key={pg.page} className="shrink-0 md:shrink">
                          <button
                            type="button"
                            aria-current={active ? "page" : undefined}
                            onClick={() => setModalDoc({ doc: modalDoc.doc, page: pg.page })}
                            className={`w-full rounded-lg border px-3 py-2 text-left transition-colors ${
                              active
                                ? "border-accent/40 bg-accent/8"
                                : "border-line hover:border-line-2 hover:bg-surface"
                            }`}
                          >
                            <span className="cite flex items-center gap-2 text-fg-muted">
                              p.{pg.page}
                              {pg.isCited ? (
                                <span aria-hidden="true" className="size-1.5 rounded-full bg-lime" />
                              ) : null}
                            </span>
                            <span className="mt-1 hidden truncate text-xs leading-snug text-fg md:block">
                              {pg.title}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </nav>

                {(() => {
                  const activePg =
                    modalDoc.doc.extractedPages.find((p) => p.page === modalDoc.page) ??
                    modalDoc.doc.extractedPages[0];
                  return (
                    <div>
                      <div className="mb-4 flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-md border border-line-2 bg-surface px-2 py-0.5 text-xs font-medium whitespace-nowrap text-fg-muted">
                          Page {activePg.page}
                        </span>
                        {activePg.isCited ? (
                          <span className="inline-flex items-center gap-1.5 rounded-md border border-accent/30 bg-accent/8 px-2 py-0.5 text-xs font-medium whitespace-nowrap text-accent">
                            <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
                            Cited passage
                          </span>
                        ) : null}
                        <span className="inline-flex items-center gap-1.5 rounded-md border border-info/30 bg-info/8 px-2 py-0.5 text-xs font-medium whitespace-nowrap text-info">
                          {modalDoc.doc.reviewStatus}
                        </span>
                      </div>

                      <article className="rounded-xl border border-line bg-surface/40 px-5 py-5 sm:px-7 sm:py-6">
                        <h3 className="display-sm text-[0.9375rem]">{activePg.title}</h3>
                        <div className="mt-4 flex flex-col gap-3.5">
                          {activePg.paragraphs.map((para, i) => (
                            <p key={i} className="text-sm leading-[1.75] text-fg">
                              {para.text}
                              {para.highlight ? (
                                <mark className="rounded-[3px] bg-lime/55 px-0.5 text-fg [box-decoration-break:clone]">
                                  {para.highlight}
                                </mark>
                              ) : null}
                              {para.afterHighlight ?? ""}
                            </p>
                          ))}
                        </div>
                      </article>

                      <p className="mt-3 text-xs text-fg-muted">
                        Uploaded {modalDoc.doc.uploadedAt} · Stored in private Nothighor LDMS bucket ·
                        SHA-256 verified.
                      </p>
                    </div>
                  );
                })()}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
