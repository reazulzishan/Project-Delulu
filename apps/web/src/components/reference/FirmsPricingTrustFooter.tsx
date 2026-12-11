"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeftRight,
  ArrowUpRight,
  BookMarked,
  Check,
  Database,
  FlaskConical,
  Languages,
  Lock,
  Mail,
  MapPin,
  Plus,
  ScrollText,
  ShieldCheck,
  Layers,
  Users,
} from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { getCopy } from "@/content/referenceCopy";
import {
  CountUpStat,
  LanguageSwitchPill,
  NothighorLogoMark,
  Reveal,
  SpotlightCard,
  usePrefersReducedMotion,
  WordRevealHeading,
} from "./primitives";

export function ForLawFirmsSection() {
  const { locale } = useI18n();
  const copy = getCopy(locale).firms;

  const getIcon = (name: string) => {
    if (name === "bookMarked") return BookMarked;
    if (name === "shieldCheck") return ShieldCheck;
    if (name === "users") return Users;
    if (name === "scrollText") return ScrollText;
    if (name === "arrowLeftRight") return ArrowLeftRight;
    return FlaskConical;
  };

  return (
    <section id="firms" className="relative border-t border-line bg-surface/30 py-20 sm:py-28">
      <div className="mx-auto w-full max-w-[78rem] px-6 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <div className="flex flex-col gap-5">
              <p className="eyebrow eyebrow-tick text-fg-muted">{copy.eyebrow}</p>
              <WordRevealHeading
                as="h2"
                text={copy.h2}
                className="display max-w-3xl text-[clamp(2rem,4.6vw,3.4rem)]"
              />
              <p className="max-w-xl text-[1.0625rem] leading-relaxed text-fg-muted">{copy.subcopy}</p>
            </div>

            <Link
              href={copy.ctaHref}
              className="group mt-9 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-lime px-5 text-[0.9375rem] font-semibold whitespace-nowrap text-[#11140d] transition-[background-color,color,border-color,transform,box-shadow] duration-200 hover:-translate-y-px hover:bg-lime-dim active:translate-y-px"
            >
              {copy.cta}
              <ArrowUpRight
                className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>

          <ul className="grid gap-3 sm:grid-cols-2">
            {copy.cards.map((card, idx) => {
              const Icon = getIcon(card.icon);
              return (
                <Reveal
                  key={card.title}
                  as="li"
                  delayMs={idx * 60}
                  className="r-card border border-line bg-surface/40 p-7"
                >
                  <Icon className="size-5 text-accent" aria-hidden="true" />
                  <h3 className="mt-5 text-lg leading-snug font-medium">{card.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-fg-muted">{card.body}</p>
                </Reveal>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function PracticeAreasSection() {
  const { locale } = useI18n();
  const copy = getCopy(locale).practiceAreas;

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

        <ul className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {copy.cards.map((card, idx) => (
            <Reveal key={card.title} as="li" delayMs={idx * 60} className="h-full">
              <SpotlightCard
                tilt
                alpha={0.16}
                className="r-card border border-line bg-surface/50 transition-colors duration-300 hover:border-line-2"
              >
                <div className="flex h-full flex-col p-6 sm:p-7">
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="display-sm text-xl">{card.title}</h3>
                    <ArrowUpRight
                      className="size-4 shrink-0 text-accent opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-fg-muted">{card.body}</p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {card.chips.map((chip) => (
                      <span
                        key={chip}
                        className="cite inline-flex items-center rounded-md border border-line-2 bg-surface px-2 py-1 leading-none text-accent"
                      >
                        {chip}
                      </span>
                    ))}
                  </div>
                  <div className="mt-auto pt-6">
                    <div className="border-t border-line pt-4">
                      <p className="eyebrow text-[10px] text-fg-muted">{copy.tryLabel}</p>
                      <p className="mt-2 text-xs leading-relaxed text-fg/80">{card.prompt}</p>
                    </div>
                  </div>
                </div>
              </SpotlightCard>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function BentoNumbersSection() {
  const { locale } = useI18n();
  const copy = getCopy(locale).bento;
  const bnDigits = locale === "bn";

  return (
    <section id="bento" className="relative border-t border-line bg-canvas py-20 sm:py-28">
      <div className="mx-auto w-full max-w-[78rem] px-6 lg:px-10">
        <div className="flex flex-col items-center gap-5 text-center">
          <p className="eyebrow eyebrow-tick text-fg-muted">{copy.eyebrow}</p>
          <WordRevealHeading
            as="h2"
            text={copy.h2}
            className="display max-w-4xl text-[clamp(2rem,4.6vw,3.4rem)]"
          />
        </div>

        <div className="mt-14 grid gap-4 lg:grid-cols-12">
          {/* Card 1: 66 RLS-protected tables (col-span-7, fill-ink) */}
          <Reveal className="r-card overflow-hidden fill-ink lg:col-span-7">
            <SpotlightCard alpha={0.14}>
              <div className="flex h-full flex-col p-7 sm:p-8">
                <div className="flex items-start justify-between gap-4">
                  <span className="grid size-10 place-items-center rounded-full bg-surface text-accent">
                    <Database className="size-4" aria-hidden="true" />
                  </span>
                  <span
                    title={copy.indicativeTitle}
                    className="eyebrow inline-flex items-center gap-1.5 rounded-full border border-accent/40 px-2.5 py-1 leading-none text-accent"
                  >
                    <span aria-hidden="true" className="inline-block size-1 rounded-full bg-current" />
                    {copy.indicativeBadge}
                  </span>
                </div>

                <p className="display mt-8 text-[clamp(2.6rem,5.5vw,4.25rem)]">
                  <CountUpStat target={66} suffix="" bnDigits={bnDigits} />
                </p>
                <p className="mt-3 max-w-md text-[0.9375rem] leading-relaxed text-fg-muted">
                  {copy.card1Label}
                </p>

                <div className="mt-auto flex flex-wrap gap-2 pt-10">
                  {copy.card1Chips.map((chip) => (
                    <span
                      key={chip}
                      className="cite inline-flex items-center rounded-md border border-line-2 bg-surface px-2 py-1 leading-none text-accent"
                    >
                      {chip}
                    </span>
                  ))}
                  <Link
                    href={copy.card1MoreHref}
                    className="cite inline-flex items-center gap-1 rounded-md border border-line-2 bg-surface px-2 py-1 leading-none text-fg-muted transition-colors hover:border-accent hover:text-accent"
                  >
                    RLS spec <ArrowUpRight className="size-3" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </SpotlightCard>
          </Reveal>

          {/* Card 2: বাংলা / EN (col-span-5, fill-lime) */}
          <Reveal delayMs={70} className="r-card overflow-hidden fill-lime lg:col-span-5">
            <SpotlightCard alpha={0.14}>
              <div className="flex h-full flex-col p-7 sm:p-8">
                <div className="flex items-start justify-between gap-4">
                  <span className="grid size-10 place-items-center rounded-full bg-[#11140d] text-[#cdf447]">
                    <Languages className="size-4" aria-hidden="true" />
                  </span>
                </div>
                <p className="display mt-auto pt-12 text-[clamp(2.2rem,4vw,3.2rem)]">{copy.card2Stat}</p>
                <p className="mt-3 max-w-xs text-[0.9375rem] leading-relaxed text-fg-muted">
                  {copy.card2Label}
                </p>
              </div>
            </SpotlightCard>
          </Reveal>

          {/* Card 3: 3 states (col-span-5, fill-soft) */}
          <Reveal delayMs={130} className="r-card overflow-hidden fill-soft lg:col-span-5">
            <SpotlightCard alpha={0.14}>
              <div className="flex h-full flex-col p-7 sm:p-8">
                <div className="flex items-start justify-between gap-4">
                  <span className="grid size-10 place-items-center rounded-full bg-surface text-accent">
                    <Layers className="size-4" aria-hidden="true" />
                  </span>
                  <span className="eyebrow inline-flex items-center gap-1.5 rounded-full border border-accent/40 px-2.5 py-1 leading-none text-accent">
                    <span aria-hidden="true" className="inline-block size-1 rounded-full bg-current" />
                    LDMS
                  </span>
                </div>
                <p className="display mt-10 text-[clamp(2.4rem,4.8vw,3.8rem)]">
                  <CountUpStat target={3} suffix={locale === "bn" ? "টি স্তর" : " states"} bnDigits={bnDigits} />
                </p>
                <p className="mt-3 max-w-xs text-[0.9375rem] leading-relaxed text-fg-muted">
                  {copy.card3Label}
                </p>
              </div>
            </SpotlightCard>
          </Reveal>

          {/* Card 4: 25 MB private vault (col-span-7, white canvas) */}
          <Reveal
            delayMs={190}
            className="r-card overflow-hidden border border-line bg-canvas lg:col-span-7"
          >
            <SpotlightCard alpha={0.14}>
              <div className="flex h-full flex-col p-7 sm:p-8">
                <div className="flex items-start justify-between gap-4">
                  <span className="grid size-10 place-items-center rounded-full bg-surface text-accent">
                    <ShieldCheck className="size-4" aria-hidden="true" />
                  </span>
                  <span className="eyebrow inline-flex items-center gap-1.5 rounded-full border border-accent/40 px-2.5 py-1 leading-none text-accent">
                    <span aria-hidden="true" className="inline-block size-1 rounded-full bg-current" />
                    AES-256 + SHA-256
                  </span>
                </div>
                <p className="display mt-10 text-[clamp(2.4rem,4.8vw,3.8rem)]">
                  <CountUpStat target={25} suffix=" MB" bnDigits={bnDigits} />
                </p>
                <p className="mt-3 max-w-md text-[0.9375rem] leading-relaxed text-fg-muted">
                  {copy.card4Label}
                </p>
              </div>
            </SpotlightCard>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export function TestimonialsSection() {
  const { locale } = useI18n();
  const copy = getCopy(locale).testimonials;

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
        </div>

        <p className="mt-6 max-w-2xl text-sm leading-relaxed text-fg-muted">{copy.honestyNote}</p>

        <ul className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {copy.items.map((item, idx) => (
            <Reveal
              key={item.name}
              as="li"
              delayMs={idx * 65}
              className="flex flex-col r-card border border-line bg-surface/50 p-7"
            >
              <blockquote className="flex-1">
                <p className="text-[0.9375rem] leading-relaxed text-fg/85">“{item.quote}”</p>
              </blockquote>
              <figcaption className="mt-6 border-t border-line pt-5">
                <p className="text-sm font-medium">{item.name}</p>
                <p className="mt-1 text-sm text-fg-muted">{item.role}</p>
                <div className="mt-4">
                  <span
                    title={copy.badgeTitle}
                    className="eyebrow inline-flex items-center gap-1.5 rounded-full border border-flag/40 px-2.5 py-1 leading-none text-flag"
                  >
                    <span aria-hidden="true" className="inline-block size-1 rounded-full bg-current" />
                    {copy.badge}
                  </span>
                </div>
              </figcaption>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function PricingSection() {
  const { locale } = useI18n();
  const copy = getCopy(locale).pricing;
  const reduced = usePrefersReducedMotion();
  const [billing, setBilling] = useState<"annual" | "monthly">("annual");

  const onToggleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      setBilling((prev) => (prev === "annual" ? "monthly" : "annual"));
    }
  };

  return (
    <section id="pricing" className="relative border-t border-line bg-canvas py-20 sm:py-28">
      <div className="mx-auto w-full max-w-[78rem] px-6 lg:px-10">
        <div className="mb-12 flex flex-col items-center gap-5 text-center">
          <p className="eyebrow eyebrow-tick text-fg-muted">{copy.eyebrow}</p>
          <WordRevealHeading
            as="h2"
            text={copy.h2}
            className="display max-w-4xl text-[clamp(2rem,4.6vw,3.4rem)]"
          />
          <p className="max-w-2xl text-[1.0625rem] leading-relaxed text-fg-muted">{copy.subcopy}</p>
        </div>

        <div>
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <div
              role="radiogroup"
              aria-label="Monthly / Annual"
              onKeyDown={onToggleKeyDown}
              className="inline-flex rounded-full border border-line-2 bg-surface/70 p-1"
            >
              <button
                type="button"
                role="radio"
                aria-checked={billing === "monthly"}
                tabIndex={billing === "monthly" ? 0 : -1}
                onClick={() => setBilling("monthly")}
                className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                  billing === "monthly" ? "bg-lime text-[#11140d]" : "text-fg-muted hover:text-fg"
                }`}
              >
                {copy.monthlyLabel}
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={billing === "annual"}
                tabIndex={billing === "annual" ? 0 : -1}
                onClick={() => setBilling("annual")}
                className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                  billing === "annual" ? "bg-lime text-[#11140d]" : "text-fg-muted hover:text-fg"
                }`}
              >
                {copy.annualLabel}
              </button>
            </div>

            {billing === "annual" ? (
              <span className="eyebrow text-accent">{copy.saveBadge}</span>
            ) : null}
          </div>

          <ul className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {copy.plans.map((plan, idx) => {
              const price = billing === "annual" ? plan.priceAnnual : plan.priceMonthly;
              return (
                <Reveal
                  key={plan.id}
                  as="li"
                  delayMs={idx * 65}
                  className={`flex flex-col r-card border p-7 sm:p-8 ${
                    plan.highlighted
                      ? "card-raise border-transparent bg-canvas ring-2 ring-lime"
                      : "border-line bg-surface/30"
                  }`}
                >
                  <h3 className="text-lg font-medium">{plan.name}</h3>

                  <div
                    key={`${plan.id}-${billing}`}
                    className="mt-5 flex items-baseline gap-1.5"
                    style={
                      reduced
                        ? undefined
                        : { animation: "240ms cubic-bezier(0.22, 1, 0.36, 1) both panel-fade-up" }
                    }
                  >
                    <span className="display text-[2.4rem] leading-none tabular-nums">{price}</span>
                    {plan.unit ? <span className="text-sm text-fg-muted">{plan.unit}</span> : null}
                  </div>

                  <p className="cite mt-2 text-fg-muted">{plan.billingNote}</p>
                  <p className="mt-5 text-sm leading-relaxed text-fg-muted">{plan.subtitle}</p>

                  <ul className="mt-6 flex flex-1 flex-col gap-3">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex gap-2.5 text-sm text-fg/85">
                        <Check className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-8">
                    <Link
                      href={plan.href}
                      className={`inline-flex h-11 w-full items-center justify-center rounded-full px-5 text-sm font-semibold transition-[background-color,color,border-color,transform,box-shadow] duration-200 active:translate-y-px ${
                        plan.highlighted
                          ? "bg-lime text-[#11140d] hover:-translate-y-px hover:bg-lime-dim"
                          : "border border-line-2 bg-canvas text-fg hover:border-fg/30 hover:bg-surface"
                      }`}
                    >
                      {plan.cta}
                    </Link>
                  </div>
                </Reveal>
              );
            })}
          </ul>

          <p className="mt-6 text-sm text-fg-muted">{copy.vatFootnote}</p>
        </div>
      </div>
    </section>
  );
}

export function TrustControlsSection() {
  const { locale } = useI18n();
  const copy = getCopy(locale).trustControls;

  return (
    <section className="relative border-t border-line bg-canvas py-20 sm:py-28">
      <div className="mx-auto w-full max-w-[78rem] px-6 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.15fr] lg:gap-20">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <div className="flex flex-col gap-5">
              <p className="eyebrow eyebrow-tick text-fg-muted">{copy.eyebrow}</p>
              <WordRevealHeading
                as="h2"
                text={copy.h2}
                className="display max-w-3xl text-[clamp(2rem,4.6vw,3.4rem)]"
              />
              <p className="max-w-xl text-[1.0625rem] leading-relaxed text-fg-muted">{copy.subcopy}</p>
            </div>

            <p className="mt-8 flex gap-3 rounded-xl border border-line bg-surface/40 p-5 text-sm leading-relaxed text-fg-muted">
              <Lock className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
              <span>{copy.callout}</span>
            </p>
          </div>

          <ul className="flex flex-col">
            {copy.items.map((item, idx) => {
              const badgeText = ("status" in item ? item.status : undefined) || copy.plannedBadge;
              const isPlanned = badgeText === "Planned" || badgeText === "পরিকল্পিত";
              return (
                <Reveal
                  key={item.title}
                  as="li"
                  delayMs={idx * 60}
                  className="flex flex-col gap-2 border-b border-line py-6 first:pt-0 last:border-b-0"
                >
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="font-medium">{item.title}</h3>
                    <span
                      className={`eyebrow inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 leading-none ${
                        isPlanned
                          ? "border-flag/40 text-flag"
                          : "border-accent/40 bg-accent/8 text-accent"
                      }`}
                    >
                      <span aria-hidden="true" className="inline-block size-1 rounded-full bg-current" />
                      {badgeText}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-fg-muted">{item.body}</p>
                </Reveal>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function FaqSection() {
  const { locale } = useI18n();
  const copy = getCopy(locale).faq;
  const [openIdx, setOpenIdx] = useState<number>(0);

  return (
    <section id="faq" className="tint relative border-t border-line bg-canvas py-20 sm:py-28">
      <div className="mx-auto w-full max-w-[78rem] px-6 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
          <div className="flex flex-col gap-5 lg:sticky lg:top-28 lg:self-start">
            <p className="eyebrow eyebrow-tick text-fg-muted">{copy.eyebrow}</p>
            <WordRevealHeading
              as="h2"
              text={copy.h2}
              className="display max-w-3xl text-[clamp(2rem,4.6vw,3.4rem)]"
            />
          </div>

          <div className="divide-y divide-line border-b border-line">
            {copy.items.map((item, idx) => {
              const isOpen = openIdx === idx;
              const panelId = `faq-panel-${idx}`;
              const btnId = `faq-btn-${idx}`;
              return (
                <div key={item.q}>
                  <h3>
                    <button
                      id={btnId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenIdx((prev) => (prev === idx ? -1 : idx))}
                      className="flex w-full items-center justify-between gap-6 py-6 text-left text-lg leading-snug font-medium text-fg transition-colors hover:text-accent"
                    >
                      <span>{item.q}</span>
                      <Plus
                        className={`size-5 shrink-0 text-accent transition-transform duration-300 ease-ref ${
                          isOpen ? "rotate-45" : "rotate-0"
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </h3>

                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={btnId}
                    className={`grid transition-[grid-template-rows,opacity] duration-300 ease-ref ${
                      isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="pb-7">
                        <p className="max-w-3xl leading-relaxed text-fg-muted">{item.a}</p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export function FinalCtaSection() {
  const { locale } = useI18n();
  const copy = getCopy(locale).finalCta;

  return (
    <section className="relative overflow-hidden border-t border-line bg-canvas">
      <div className="relative mx-auto w-full max-w-[78rem] px-6 py-24 sm:py-32 lg:px-10">
        <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
          <NothighorLogoMark className="size-10" />
          <WordRevealHeading
            as="h2"
            text={copy.h2}
            className="display mt-8 text-[clamp(2.2rem,5vw,3.6rem)]"
          />
          <p className="mt-6 text-[1.0625rem] leading-relaxed text-fg-muted">{copy.subcopy}</p>

          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Link
              href={copy.primaryHref}
              className="group inline-flex h-12.5 items-center justify-center gap-2 rounded-full bg-lime px-7 text-base font-semibold whitespace-nowrap text-[#11140d] transition-[background-color,color,border-color,transform,box-shadow] duration-200 hover:-translate-y-px hover:bg-lime-dim active:translate-y-px"
            >
              {copy.primaryCta}
            </Link>
            <Link
              href={copy.secondaryHref}
              className="group inline-flex h-12.5 items-center justify-center gap-2 rounded-full border border-line-2 bg-canvas px-7 text-base font-semibold whitespace-nowrap text-fg transition-[background-color,color,border-color,transform,box-shadow] duration-200 hover:border-fg/30 hover:bg-surface active:translate-y-px"
            >
              {copy.secondaryCta}
              <ArrowUpRight
                className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>

          <p className="mt-9 max-w-lg text-xs leading-relaxed text-fg-muted/80">{copy.disclaimer}</p>
        </div>
      </div>
    </section>
  );
}

export function SiteFooter() {
  const { locale } = useI18n();
  const pathname = usePathname();
  const copy = getCopy(locale).footer;
  const homeHref = pathname?.startsWith("/bn") ? "/bn" : pathname?.startsWith("/en") ? "/en" : "/";

  return (
    <footer className="panel-dark relative overflow-hidden bg-canvas">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[26rem]"
        style={{
          background: "radial-gradient(64% 110% at 18% 0%, rgb(205 244 71 / 0.10), transparent 62%)",
        }}
      />

      <div className="relative mx-auto w-full max-w-[78rem] px-6 lg:px-10">
        <div className="grid gap-12 py-16 lg:grid-cols-[1.5fr_1fr_1fr_1fr] lg:py-20">
          <div className="max-w-sm">
            <Link href={homeHref} aria-label="Nothighor" className="inline-flex items-center gap-2.5">
              <NothighorLogoMark className="size-7" />
              <span className="display text-xl leading-none">
                Nothi<span className="text-accent">ghor</span>
              </span>
            </Link>

            <p className="mt-5 text-[0.9375rem] leading-relaxed text-fg-muted">{copy.tagline}</p>

            <ul className="mt-7 flex flex-col gap-3 text-sm text-fg-muted">
              <li className="flex items-center gap-2.5">
                <MapPin className="size-4 shrink-0 text-accent" aria-hidden="true" />
                <span>{copy.location}</span>
              </li>
              <li>
                <a
                  href={`mailto:${copy.email}`}
                  className="flex items-center gap-2.5 transition-colors hover:text-fg"
                >
                  <Mail className="size-4 shrink-0 text-accent" aria-hidden="true" />
                  <span>{copy.email}</span>
                </a>
              </li>
            </ul>

            <div className="mt-7">
              <LanguageSwitchPill dark />
            </div>
          </div>

          {copy.columns.map((col) => (
            <nav key={col.heading} aria-label={col.heading}>
              <h2 className="eyebrow text-fg-muted">{col.heading}</h2>
              <ul className="mt-5 flex flex-col gap-3.5">
                {col.links.map((lk) => (
                  <li key={lk.href}>
                    <Link
                      href={lk.href}
                      className="text-sm text-fg/85 transition-colors hover:text-accent"
                    >
                      {lk.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="border-t border-line py-8">
          <p className="max-w-4xl text-sm leading-relaxed text-fg-muted">{copy.disclaimer}</p>
        </div>

        <div className="flex flex-col items-center gap-2 border-t border-line py-7 text-xs text-fg-muted sm:flex-row sm:justify-between">
          <p>{copy.copyrightLeft}</p>
          <p>{copy.copyrightRight}</p>
        </div>
      </div>
    </footer>
  );
}
