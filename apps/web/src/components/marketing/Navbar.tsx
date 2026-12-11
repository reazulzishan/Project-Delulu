"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Languages, Menu, Scale, X, ArrowRight } from "lucide-react";
import { SITE_EN } from "@/content/en/site";
import { SITE_BN } from "@/content/bn/site";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { TRANSITION_FAST } from "@/animations/transitions";

export function Navbar() {
  const { locale, setLocale } = useI18n();
  const { user } = useAuth();
  const pathname = usePathname();
  const content = locale === "bn" ? SITE_BN.nav : SITE_EN.nav;

  const [scrolled, setScrolled] = useState(false);
  const [solutionsOpen, setSolutionsOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 14);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setSolutionsOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSolutionsOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClickOutside);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const solutionLinks = [
    { href: "/for-lawyers", title: content.forLawyers, desc: content.forLawyersDesc },
    { href: "/for-muhuris", title: content.forMuhuris, desc: content.forMuhurisDesc },
    { href: "/for-chambers", title: content.forChambers, desc: content.forChambersDesc },
  ];

  const isActive = (href: string) => pathname === href;

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-200 ${
        scrolled
          ? "bg-white/95 backdrop-blur-md border-b border-ivory-300 shadow-[0_1px_8px_rgba(16,28,44,0.05)]"
          : "bg-ivory-100/85 backdrop-blur-sm border-b border-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5 group focus:outline-none focus-visible:ring-2 focus-visible:ring-emeraldBrand-600 rounded-lg">
          <div className="w-9 h-9 rounded-xl bg-navy-900 text-gold-400 flex items-center justify-center shadow-sm group-hover:bg-navy-800 transition">
            <Scale className="w-4.5 h-4.5" />
          </div>
          <div className="leading-tight">
            <span className="font-bold text-[16px] tracking-tight text-navy-900">Nothighor</span>
            <span className="hidden sm:block text-[10px] font-medium text-slateLegal-500">
              Bangladesh Legal OS
            </span>
          </div>
        </Link>

        {/* Center Navigation */}
        <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-1">
          <Link
            href="/product"
            className={`px-3.5 py-2 rounded-lg text-sm font-medium transition ${
              isActive("/product") ? "text-navy-900 bg-ivory-200" : "text-slateLegal-600 hover:text-navy-900 hover:bg-ivory-200/70"
            }`}
          >
            {content.product}
          </Link>

          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              aria-expanded={solutionsOpen}
              aria-haspopup="menu"
              onClick={() => setSolutionsOpen((v) => !v)}
              className={`inline-flex items-center gap-1 px-3.5 py-2 rounded-lg text-sm font-medium transition ${
                ["/for-lawyers", "/for-muhuris", "/for-chambers"].includes(pathname)
                  ? "text-navy-900 bg-ivory-200"
                  : "text-slateLegal-600 hover:text-navy-900 hover:bg-ivory-200/70"
              }`}
            >
              {content.solutions}
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${solutionsOpen ? "rotate-180" : ""}`} />
            </button>

            <AnimatePresence>
              {solutionsOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={TRANSITION_FAST}
                  role="menu"
                  className="absolute left-0 mt-2 w-80 bg-white rounded-2xl border border-ivory-300 shadow-editorial-lg p-2 z-50"
                >
                  {solutionLinks.map((s) => (
                    <Link
                      key={s.href}
                      href={s.href}
                      role="menuitem"
                      onClick={() => setSolutionsOpen(false)}
                      className="block p-3 rounded-xl hover:bg-ivory-100 transition"
                    >
                      <div className="text-sm font-semibold text-navy-900">{s.title}</div>
                      <div className="text-xs text-slateLegal-600 mt-0.5">{s.desc}</div>
                    </Link>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <Link
            href="/ai-document-intelligence"
            className={`px-3.5 py-2 rounded-lg text-sm font-medium transition ${
              isActive("/ai-document-intelligence") ? "text-navy-900 bg-ivory-200" : "text-slateLegal-600 hover:text-navy-900 hover:bg-ivory-200/70"
            }`}
          >
            {content.aiIntelligence}
          </Link>
          <Link
            href="/security"
            className={`px-3.5 py-2 rounded-lg text-sm font-medium transition ${
              isActive("/security") ? "text-navy-900 bg-ivory-200" : "text-slateLegal-600 hover:text-navy-900 hover:bg-ivory-200/70"
            }`}
          >
            {content.security}
          </Link>
          <Link
            href="/pricing"
            className={`px-3.5 py-2 rounded-lg text-sm font-medium transition ${
              isActive("/pricing") ? "text-navy-900 bg-ivory-200" : "text-slateLegal-600 hover:text-navy-900 hover:bg-ivory-200/70"
            }`}
          >
            {content.pricing}
          </Link>
        </nav>

        {/* Right Controls */}
        <div className="hidden lg:flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setLocale(locale === "en" ? "bn" : "en")}
            aria-label="Toggle language"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-ivory-300 bg-white hover:bg-ivory-100 text-xs font-semibold text-navy-900 transition"
          >
            <Languages className="w-3.5 h-3.5 text-emeraldBrand-600" />
            {locale === "en" ? "বাংলা" : "EN"}
          </button>

          <Link
            href={user ? "/dashboard" : "/login"}
            className="px-3.5 py-2 rounded-xl text-sm font-semibold text-navy-900 hover:bg-ivory-200 transition"
          >
            {user ? content.openWorkspace : content.signIn}
          </Link>

          <Link
            href="/contact"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold shadow-sm transition"
          >
            {content.bookDemo}
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Mobile Controls */}
        <div className="flex lg:hidden items-center gap-2">
          <button
            type="button"
            onClick={() => setLocale(locale === "en" ? "bn" : "en")}
            className="px-2.5 py-1.5 rounded-lg border border-ivory-300 bg-white text-xs font-semibold text-navy-900"
          >
            {locale === "en" ? "বাংলা" : "EN"}
          </button>
          <button
            type="button"
            aria-label="Toggle navigation menu"
            onClick={() => setMobileOpen((v) => !v)}
            className="p-2 rounded-lg border border-ivory-300 bg-white text-navy-900"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-white border-b border-ivory-300 overflow-hidden"
          >
            <div className="px-4 py-4 space-y-1.5">
              {[
                { href: "/product", label: content.product },
                { href: "/ai-document-intelligence", label: content.aiIntelligence },
                { href: "/for-lawyers", label: content.forLawyers },
                { href: "/for-muhuris", label: content.forMuhuris },
                { href: "/for-chambers", label: content.forChambers },
                { href: "/security", label: content.security },
                { href: "/pricing", label: content.pricing },
                { href: "/about", label: locale === "bn" ? "আমাদের সম্পর্কে" : "About" },
              ].map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setMobileOpen(false)}
                  className="block px-3 py-2.5 rounded-xl text-sm font-medium text-navy-900 hover:bg-ivory-100"
                >
                  {l.label}
                </Link>
              ))}
              <div className="pt-3 mt-2 border-t border-ivory-200 grid grid-cols-2 gap-2">
                <Link
                  href={user ? "/dashboard" : "/login"}
                  onClick={() => setMobileOpen(false)}
                  className="py-2.5 text-center rounded-xl border border-ivory-300 text-sm font-semibold text-navy-900"
                >
                  {user ? content.openWorkspace : content.signIn}
                </Link>
                <Link
                  href="/contact"
                  onClick={() => setMobileOpen(false)}
                  className="py-2.5 text-center rounded-xl bg-navy-900 text-white text-sm font-semibold"
                >
                  {content.bookDemo}
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
