"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

export type Locale = "en" | "bn";

const DICT: Record<Locale, Record<string, string>> = {
  en: {
    appName: "Nothighor",
    tagline: "The Intelligent Operating System for Legal Work",
    dashboard: "Dashboard",
    causeList: "Cause List",
    cases: "Cases",
    clients: "Clients",
    documents: "LDMS Vault",
    aiSearch: "BLDI Smart Search",
    settings: "Chamber & Billing",
    signOut: "Sign Out",
    welcomeBack: "Welcome back",
    muhuriMode: "Muhuri Workspace",
    lawyerMode: "Advocate Workspace",
    adminMode: "Chamber Admin",
    totalCases: "Active cases",
    totalClients: "Clients",
    todaysHearings: "Today's hearings",
    awaitingApproval: "Awaiting review",
    openTasks: "Open tasks",
    newClient: "Add client",
    newCase: "Register case",
    uploadDoc: "Upload document",
    addHearing: "Add court date",
    recordOutcome: "Record outcome & next date",
    approve: "Approve (Verify)",
    needsCorrection: "Needs correction",
    runBldi: "Run BLDI OCR & Extract",
    summarize: "AI Case Brief",
    searchPlaceholder: "Search Bangla or English (e.g. গত মাসে upload করা জমি সংক্রান্ত document দেখাও)",
    disclaimer: "AI assists chamber operations only — never legal advice. Advocate verification is mandatory.",
  },
  bn: {
    appName: "নথিঘর (Nothighor)",
    tagline: "আইনি কাজের বুদ্ধিমান অপারেটিং সিস্টেম",
    dashboard: "ড্যাশবোর্ড",
    causeList: "কজ লিস্ট (ডেইলি ডায়রি)",
    cases: "মামলাসমূহ",
    clients: "মক্কেল (ক্লায়েন্ট)",
    documents: "নথিপত্র (LDMS)",
    aiSearch: "এআই স্মার্ট সার্চ",
    settings: "চেম্বার ও বিলিং",
    signOut: "লগ আউট",
    welcomeBack: "স্বাগতম",
    muhuriMode: "মুহুরি ওয়ার্কস্পেস",
    lawyerMode: "অ্যাডভোকেট ওয়ার্কস্পেস",
    adminMode: "চেম্বার অ্যাডমিন",
    totalCases: "সক্রিয় মামলা",
    totalClients: "মোট মক্কেল",
    todaysHearings: "আজকের শুনানি",
    awaitingApproval: "অনুমোদনের অপেক্ষায়",
    openTasks: "বকেয়া কাজ",
    newClient: "নতুন মক্কেল",
    newCase: "নতুন মামলা নিবন্ধন",
    uploadDoc: "নথি আপলোড",
    addHearing: "নতুন তারিখ যোগ",
    recordOutcome: "ফলাফল ও পরবর্তী তারিখ",
    approve: "যাচাই ও অনুমোদন",
    needsCorrection: "সংশোধন প্রয়োজন",
    runBldi: "BLDI ওসিআর চালান",
    summarize: "এআই সারসংক্ষেপ",
    searchPlaceholder: "বাংলা বা ইংরেজিতে খুঁজুন (যেমন: গত মাসে upload করা জমি সংক্রান্ত document দেখাও)",
    disclaimer: "এআই শুধুমাত্র দাপ্তরিক সহায়তার জন্য — আইনি পরামর্শ নয়। অ্যাডভোকেটের যাচাই আবশ্যক।",
  },
};

interface I18nCtx {
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: (key: string) => string;
}

const I18nContext = createContext<I18nCtx>({
  locale: "en",
  setLocale: () => {},
  t: (k) => k,
});

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [locale, setLocaleState] = useState<Locale>(() => {
    if (pathname?.startsWith("/bn")) return "bn";
    return "en";
  });

  useEffect(() => {
    if (pathname?.startsWith("/bn")) {
      setLocaleState("bn");
      if (typeof window !== "undefined") localStorage.setItem("nothighor_locale", "bn");
    } else if (pathname?.startsWith("/en")) {
      setLocaleState("en");
      if (typeof window !== "undefined") localStorage.setItem("nothighor_locale", "en");
    } else if (typeof window !== "undefined") {
      const saved = localStorage.getItem("nothighor_locale");
      if (saved === "bn" || saved === "en") setLocaleState(saved);
    }
  }, [pathname]);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = locale;
    }
  }, [locale]);

  const setLocale = (l: Locale) => {
    setLocaleState(l);
    if (typeof window !== "undefined") {
      localStorage.setItem("nothighor_locale", l);
      document.documentElement.lang = l;
    }
    if (pathname?.startsWith("/en/") || pathname === "/en") {
      const nextPath = pathname === "/en" ? `/${l}` : pathname.replace(/^\/en\//, `/${l}/`);
      router.push(nextPath, { scroll: false });
    } else if (pathname?.startsWith("/bn/") || pathname === "/bn") {
      const nextPath = pathname === "/bn" ? `/${l}` : pathname.replace(/^\/bn\//, `/${l}/`);
      router.push(nextPath, { scroll: false });
    }
  };

  const t = (key: string) => DICT[locale][key] || DICT.en[key] || key;

  return <I18nContext.Provider value={{ locale, setLocale, t }}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  return useContext(I18nContext);
}
