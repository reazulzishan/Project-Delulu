export interface ConfigurablePlan {
  id: string;
  code: "STARTER" | "PROFESSIONAL" | "CHAMBER" | "ENTERPRISE";
  name: { en: string; bn: string };
  audience: { en: string; bn: string };
  recommended?: boolean;
  monthlyLabel: { en: string; bn: string };
  yearlyLabel: { en: string; bn: string };
  usersLimit: { en: string; bn: string };
  caseCapacity: { en: string; bn: string };
  storageLimit: { en: string; bn: string };
  aiCredits: { en: string; bn: string };
  support: { en: string; bn: string };
  includedModules: { en: string[]; bn: string[] };
  ctaHref: string;
}

/**
 * Configurable Nothighor pricing structure.
 * Values are intentionally configurable rather than hardcoded unvalidated market prices.
 */
export const PRICING_PLANS: ConfigurablePlan[] = [
  {
    id: "starter",
    code: "STARTER",
    name: { en: "Starter", bn: "স্টার্টার (ফ্রি)" },
    audience: {
      en: "Individual advocates evaluating digital case & diary workflows",
      bn: "একক অ্যাডভোকেটদের ডিজিটাল মামলা ও ডায়রি পরিচালনার জন্য",
    },
    monthlyLabel: { en: "Free", bn: "ফ্রি" },
    yearlyLabel: { en: "Free", bn: "ফ্রি" },
    usersLimit: { en: "Up to 3 seats (Advocate + Muhuri)", bn: "সর্বোচ্চ ৩ জন ব্যবহারকারী" },
    caseCapacity: { en: "Up to 25 active cases", bn: "সর্বোচ্চ ২৫টি সক্রিয় মামলা" },
    storageLimit: { en: "1 GB private encrypted storage", bn: "১ জিবি নিরাপদ স্টোরেজ" },
    aiCredits: { en: "50 OCR & AI pages / month", bn: "মাসে ৫০ পৃষ্ঠা ওসিআর ও এআই" },
    support: { en: "Documentation & email support", bn: "ডকুমেন্টেশন ও ইমেইল সহায়তা" },
    includedModules: {
      en: ["Case & Client Registry", "Daily Cause List", "LDMS Vault & Versioning", "Basic Bangla/English OCR"],
      bn: ["মামলা ও মক্কেল রেজিস্টার", "ডেইলি কজ লিস্ট", "নথিপত্র ভল্ট ও ভার্সন", "বেসিক বাংলা/ইংরেজি ওসিআর"],
    },
    ctaHref: "/login",
  },
  {
    id: "professional",
    code: "PROFESSIONAL",
    name: { en: "Professional", bn: "প্রফেশনাল" },
    audience: {
      en: "Practicing advocates and busy Muhuri teams",
      bn: "ব্যস্ত অ্যাডভোকেট ও মুহুরি টিমের দৈনন্দিন কাজের জন্য",
    },
    recommended: true,
    monthlyLabel: { en: "Pilot Rate · Custom BDT", bn: "পাইলট প্ল্যান · কাস্টম BDT" },
    yearlyLabel: { en: "Annual Pilot · 20% Off", bn: "বার্ষিক প্ল্যান · ২০% সাশ্রয়" },
    usersLimit: { en: "Up to 10 seats", bn: "সর্বোচ্চ ১০ জন ব্যবহারকারী" },
    caseCapacity: { en: "Unlimited active cases", bn: "আনলিমিটেড সক্রিয় মামলা" },
    storageLimit: { en: "10 GB private encrypted storage", bn: "১০ জিবি নিরাপদ স্টোরেজ" },
    aiCredits: { en: "500 OCR & AI pages / month + add-on packs", bn: "মাসে ৫০০ পৃষ্ঠা ওসিআর ও এআই + অ্যাড-অন" },
    support: { en: "Priority chamber onboarding & support", bn: "অগ্রাধিকার অনবোর্ডিং ও সাপোর্ট" },
    includedModules: {
      en: [
        "Everything in Starter",
        "Lawyer–Muhuri Task Workspace",
        "Bangla Legal Document Intelligence",
        "Human-in-the-Loop Entity Sync",
        "Bilingual Template Drafting",
      ],
      bn: [
        "স্টার্টারের সকল সুবিধা",
        "অ্যাডভোকেট–মুহুরি টাস্ক ওয়ার্কস্পেস",
        "বাংলা লিগ্যাল ডকুমেন্ট ইন্টেলিজেন্স",
        "হিউম্যান ভেরিফিকেশন ও সিঙ্ক",
        "বাংলা/ইংরেজি ড্রাফটিং টেমপ্লেট",
      ],
    },
    ctaHref: "/contact?plan=professional",
  },
  {
    id: "chamber",
    code: "CHAMBER",
    name: { en: "Chamber", bn: "চেম্বার" },
    audience: {
      en: "Multi-advocate law chambers & litigation teams",
      bn: "বহু-অ্যাডভোকেট ল চেম্বার ও লিটিগেশন টিমের জন্য",
    },
    monthlyLabel: { en: "Chamber Tier · Custom BDT", bn: "চেম্বার টিয়ার · কাস্টম BDT" },
    yearlyLabel: { en: "Annual Chamber · 20% Off", bn: "বার্ষিক চেম্বার · ২০% সাশ্রয়" },
    usersLimit: { en: "Up to 50 seats (Admin, Lawyers, Muhuris)", bn: "সর্বোচ্চ ৫০ জন সদস্য" },
    caseCapacity: { en: "Unlimited cases & custom categories", bn: "আনলিমিটেড মামলা ও কাস্টম ক্যাটাগরি" },
    storageLimit: { en: "100 GB private encrypted storage", bn: "১০০ জিবি নিরাপদ স্টোরেজ" },
    aiCredits: { en: "3,000 OCR & AI pages / month", bn: "মাসে ৩,০০০ পৃষ্ঠা ওসিআর ও এআই" },
    support: { en: "Dedicated onboarding & staff training", bn: "ডেডিকেটেড অনবোর্ডিং ও ট্রেনিং" },
    includedModules: {
      en: [
        "Everything in Professional",
        "Granular Document Permissions & Client Shares",
        "Chamber-Wide Audit & Pilot Telemetry",
        "Custom Document Categories & Templates",
        "Usage & Billing Governance",
      ],
      bn: [
        "প্রফেশনালের সকল সুবিধা",
        "নথি-ভিত্তিক পারমিশন ও ক্লায়েন্ট শেয়ার",
        "চেম্বার অডিট ও টেলিমেট্রি রিপোর্ট",
        "কাস্টম ক্যাটাগরি ও টেমপ্লেট",
        "ব্যবহার ও বিলিং ব্যবস্থাপনা",
      ],
    },
    ctaHref: "/contact?plan=chamber",
  },
  {
    id: "enterprise",
    code: "ENTERPRISE",
    name: { en: "Enterprise", bn: "এন্টারপ্রাইজ" },
    audience: {
      en: "Large law firms, corporate legal departments & institutions",
      bn: "বৃহৎ ল ফার্ম ও কর্পোরেট লিগ্যাল বিভাগের জন্য",
    },
    monthlyLabel: { en: "Custom Agreement", bn: "কাস্টম চুক্তি" },
    yearlyLabel: { en: "Custom Agreement", bn: "কাস্টম চুক্তি" },
    usersLimit: { en: "Unlimited seats & multi-chamber", bn: "আনলিমিটেড সদস্য ও মাল্টি-চেম্বার" },
    caseCapacity: { en: "Unlimited with archival retention", bn: "আনলিমিটেড ও আর্কাইভাল রিটেনশন" },
    storageLimit: { en: "Custom dedicated storage & backups", bn: "ডেডিকেটেড স্টোরেজ ও ব্যাকআপ" },
    aiCredits: { en: "Custom high-volume OCR & AI SLA", bn: "কাস্টম হাই-ভলিউম ওসিআর ও এআই" },
    support: { en: "Dedicated account engineer & SLA", bn: "ডেডিকেটেড ইঞ্জিনিয়ার ও SLA" },
    includedModules: {
      en: [
        "Everything in Chamber",
        "Dedicated Database & Storage Isolation",
        "Custom Migration & Legacy Bijoy Import",
        "Custom Retention & Compliance Controls",
      ],
      bn: [
        "চেম্বারের সকল সুবিধা",
        "ডেডিকেটেড ডেটাবেস ও স্টোরেজ আইসোলেশন",
        "লিগ্যাসি বিজয় নথি মাইগ্রেশন",
        "কাস্টম রিটেনশন ও কমপ্লায়েন্স",
      ],
    },
    ctaHref: "/contact?plan=enterprise",
  },
];
