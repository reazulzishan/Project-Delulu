"use client";

import React from "react";
import Link from "next/link";
import { Languages, Scale } from "lucide-react";
import { SITE_EN } from "@/content/en/site";
import { SITE_BN } from "@/content/bn/site";
import { useI18n } from "@/lib/i18n";

export function Footer() {
  const { locale, setLocale } = useI18n();
  const c = locale === "bn" ? SITE_BN : SITE_EN;

  return (
    <footer className="bg-navy-950 text-slate-300 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4 space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-white/10 border border-gold-400/30 text-gold-400 flex items-center justify-center">
                <Scale className="w-5 h-5" />
              </div>
              <span className="font-bold text-lg text-white tracking-tight">Nothighor</span>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">{c.footer.tagline}</p>
            <button
              type="button"
              onClick={() => setLocale(locale === "en" ? "bn" : "en")}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-white transition"
            >
              <Languages className="w-3.5 h-3.5 text-gold-400" />
              {locale === "en" ? "বাংলা সংস্করণ দেখুন" : "Switch to English"}
            </button>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-white">Product</div>
            <ul className="space-y-2 text-sm text-slate-400">
              <li><Link href="/product" className="hover:text-white transition">Overview</Link></li>
              <li><Link href="/product#cases" className="hover:text-white transition">Case Management</Link></li>
              <li><Link href="/ai-document-intelligence" className="hover:text-white transition">Document Intelligence</Link></li>
              <li><Link href="/product#collaboration" className="hover:text-white transition">Collaboration</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-white">Solutions</div>
            <ul className="space-y-2 text-sm text-slate-400">
              <li><Link href="/for-lawyers" className="hover:text-white transition">For Lawyers</Link></li>
              <li><Link href="/for-muhuris" className="hover:text-white transition">For Muhuris (মুহুরি)</Link></li>
              <li><Link href="/for-chambers" className="hover:text-white transition">For Chambers</Link></li>
              <li><Link href="/pricing" className="hover:text-white transition">Pricing</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-white">Resources</div>
            <ul className="space-y-2 text-sm text-slate-400">
              <li><Link href="/security" className="hover:text-white transition">Security &amp; RLS</Link></li>
              <li><Link href="/#faq" className="hover:text-white transition">FAQ</Link></li>
              <li><Link href="/about" className="hover:text-white transition">About Nothighor</Link></li>
              <li><Link href="/contact" className="hover:text-white transition">Book a Demo</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-white">Legal</div>
            <ul className="space-y-2 text-sm text-slate-400">
              <li><Link href="/security#privacy" className="hover:text-white transition">Privacy Policy</Link></li>
              <li><Link href="/security#terms" className="hover:text-white transition">Terms of Service</Link></li>
              <li><Link href="/security#disclaimer" className="hover:text-white transition">Legal Disclaimer</Link></li>
              <li><Link href="/security#data-policy" className="hover:text-white transition">AI Data Policy</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
          <div>{c.footer.copyright}</div>
          <div className="text-slate-500 max-w-xl sm:text-right">{c.footer.disclaimer}</div>
        </div>
      </div>
    </footer>
  );
}
