"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { getCopy } from "@/content/referenceCopy";
import { NothighorLogoMark, LanguageSwitchPill } from "./primitives";

export function SiteHeader() {
  const { locale } = useI18n();
  const pathname = usePathname();
  const copy = getCopy(locale);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) {
      document.body.style.overflow = "";
      return;
    }
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const homeHref = pathname?.startsWith("/bn") ? "/bn" : pathname?.startsWith("/en") ? "/en" : "/";

  const isActive = (href: string) => {
    if (!pathname) return false;
    const cleanTarget = href.replace(/^\/(en|bn)/, "");
    const cleanCurrent = pathname.replace(/^\/(en|bn)/, "");
    return cleanTarget.length > 0 && cleanCurrent === cleanTarget;
  };

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-full focus:bg-[#11140d] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        {copy.skipToContent}
      </a>
      <header
        className={`sticky top-0 z-50 transition-colors duration-300 border-b ${
          scrolled || menuOpen
            ? "border-line bg-canvas/85 backdrop-blur-xl"
            : "border-transparent bg-canvas/65 backdrop-blur-md"
        }`}
      >
        <div className="mx-auto flex h-18 w-full max-w-[78rem] items-center justify-between gap-6 px-6 lg:px-10">
          <Link href={homeHref} aria-label="Nothighor" className="shrink-0">
            <span className="inline-flex items-center gap-2.5">
              <NothighorLogoMark className="h-[1.6rem] w-[1.6rem]" />
              <span className="display text-[1.35rem] leading-none tracking-[-0.03em]">
                Nothi<span className="text-accent">ghor</span>
              </span>
            </span>
          </Link>

          <nav aria-label="Primary" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {copy.nav.links.map((item) => {
                const active = isActive(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={`relative inline-flex items-center rounded-full px-3.5 py-2 text-[0.9375rem] transition-colors duration-150 ${
                        active ? "font-medium text-fg" : "text-fg-muted hover:text-fg"
                      }`}
                    >
                      {item.label}
                      {active ? (
                        <span
                          aria-hidden="true"
                          className="absolute bottom-1 left-1/2 h-0.5 w-4 -translate-x-1/2 rounded-full bg-accent"
                        />
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-3 sm:flex">
              <LanguageSwitchPill />
              <Link
                href={copy.nav.loginHref}
                className="group inline-flex h-9 items-center justify-center gap-2 rounded-full border border-line-2 bg-canvas px-4 text-sm font-semibold whitespace-nowrap text-fg transition-[background-color,color,border-color,transform,box-shadow] duration-200 hover:border-fg/30 hover:bg-surface active:translate-y-px"
              >
                {copy.nav.login}
              </Link>
              <Link
                href={copy.nav.bookDemoHref}
                className="group inline-flex h-9 items-center justify-center gap-2 rounded-full bg-lime px-4 text-sm font-semibold whitespace-nowrap text-[#11140d] transition-[background-color,color,border-color,transform,box-shadow] duration-200 hover:-translate-y-px hover:bg-lime-dim active:translate-y-px"
              >
                {copy.nav.bookDemo}
              </Link>
            </div>

            <button
              type="button"
              aria-expanded={menuOpen}
              aria-controls="mobile-nav"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              onClick={() => setMenuOpen((v) => !v)}
              className="grid size-10 place-items-center rounded-full border border-line-2 text-fg transition-colors hover:bg-surface lg:hidden"
            >
              {menuOpen ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
            </button>
          </div>
        </div>

        {menuOpen ? (
          <div
            id="mobile-nav"
            className="fixed inset-x-0 top-18 bottom-0 z-50 overflow-y-auto border-t border-line bg-canvas px-6 py-6 lg:hidden"
          >
            <nav aria-label="Mobile navigation">
              <ul>
                {[...copy.nav.links, ...copy.nav.mobileExtra].map((item) => (
                  <li key={item.href} className="border-b border-line last:border-b-0">
                    <Link
                      href={item.href}
                      onClick={() => setMenuOpen(false)}
                      className="display block py-4 text-[1.75rem] leading-tight text-fg transition-colors hover:text-accent"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="mt-7 flex flex-col gap-4">
              <Link
                href={copy.nav.loginHref}
                onClick={() => setMenuOpen(false)}
                className="inline-flex h-11 w-full items-center justify-center rounded-full border border-line-2 bg-canvas px-5 text-sm font-semibold text-fg transition-colors hover:bg-surface"
              >
                {copy.nav.login}
              </Link>
              <div className="flex items-center justify-between gap-4">
                <LanguageSwitchPill />
                <Link
                  href={copy.nav.bookDemoHref}
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex h-10 items-center justify-center rounded-full bg-lime px-5 text-sm font-semibold text-[#11140d] transition-colors hover:bg-lime-dim"
                >
                  {copy.nav.bookDemo}
                </Link>
              </div>
            </div>
          </div>
        ) : null}
      </header>
    </>
  );
}
