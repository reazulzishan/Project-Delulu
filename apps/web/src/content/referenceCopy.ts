import type { Locale } from "@/lib/i18n";

export interface HeroCardItem {
  id: string;
  theme: "lime" | "white" | "ink";
  icon: "sparkles" | "check" | "alert" | "calendar" | "file";
  label: string;
  body: string;
  bodyIsCite?: boolean;
  footer?: string;
  left: string;
  top: string;
  zIndex: number;
  rotate: number;
  floatDur: string;
  floatDelay: string;
  floatDist: string;
  parallaxBase: number;
}

export interface CapabilityTab {
  id: string;
  tabLabel: string;
  h3: string;
  body: string;
  bullets: string[];
  figCaptionLeft: string;
  figCaptionRight: string;
  steps: { num: string; text: string }[];
  citations: string[];
}

export interface WorkspaceDocPage {
  page: number;
  title: string;
  paragraphs: { text: string; highlight?: string; afterHighlight?: string }[];
  isCited?: boolean;
}

export interface WorkspaceDocument {
  id: string;
  name: string;
  type: string;
  pages: number;
  size: string;
  status: string;
  reviewStatus: "VERIFIED" | "PENDING" | "NEEDS_CORRECTION";
  passagesCount: number;
  uploadedAt: string;
  defaultPage: number;
  extractedPages: WorkspaceDocPage[];
}

export interface PricingPlan {
  id: string;
  name: string;
  priceAnnual: string;
  priceMonthly: string;
  unit?: string;
  billingNote: string;
  subtitle: string;
  features: string[];
  cta: string;
  href: string;
  highlighted?: boolean;
}

export const WORKSPACE_DOCUMENTS: WorkspaceDocument[] = [
  {
    id: "saf-kabala-deed",
    name: "Saf_Kabala_Deed_4412.pdf",
    type: "Land Deed",
    pages: 12,
    size: "1.8 MB",
    status: "BLDI OCR Ready",
    reviewStatus: "VERIFIED",
    passagesCount: 34,
    uploadedAt: "14 Oct 2026",
    defaultPage: 3,
    extractedPages: [
      {
        page: 1,
        title: "Sub-Registry Office, Tejgaon, Dhaka — Deed No. 4412/2019",
        paragraphs: [
          {
            text: "সাফ কবলা দলিল নং ৪৪১২/২০১৯ — তেজগাঁও সাব-রেজিস্ট্রি অফিস, ঢাকা। দাতা: আলহাজ্ব আব্দুল করিম। গ্রহীতা: মেঘনা হোল্ডিংস লিমিটেড।",
          },
          {
            text: "BLDI Confidence: 97.4% · Encoded UTF-8 normalized from scanned court certified copy.",
          },
        ],
      },
      {
        page: 3,
        title: "Schedule of Property — Mouza Dhanmondi, RS Khatian 418",
        isCited: true,
        paragraphs: [
          {
            text: "তফসিল পরিচয়: জেলা ঢাকা, থানা ধানমন্ডি, মৌজা ধানমন্ডি, জে.এল. নং ১৫। ",
            highlight:
              "সি.এস. খতিয়ান নং ১১২, এস.এ. খতিয়ান নং ২৪৫, আর.এস. খতিয়ান নং ৪১৮ এবং মহানগর জরিপ খতিয়ান নং ৮০৯ — দাগ নং ৬১৪, জমির পরিমাণ ৮.৫০ অযুতাংশ।",
          },
          {
            text: "Extracted Entities: RS Khatian 418 · BS Khatian 809 · Dag No. 614 · Area 8.50 Decimals (Verified by Adv. Farhana Akter).",
          },
        ],
      },
      {
        page: 12,
        title: "Registration Endorsement & Volume Reference",
        paragraphs: [
          {
            text: "Registered under Section 17 & Section 60 of the Registration Act 1908. Volume 84, Pages 112–123.",
          },
        ],
      },
    ],
  },
  {
    id: "order-sheet-oct",
    name: "Order_Sheet_14_Oct.pdf",
    type: "Court Order",
    pages: 3,
    size: "420 KB",
    status: "BLDI OCR Ready",
    reviewStatus: "VERIFIED",
    passagesCount: 9,
    uploadedAt: "15 Oct 2026",
    defaultPage: 2,
    extractedPages: [
      {
        page: 1,
        title: "3rd Joint District Judge Court, Dhaka — Title Suit No. 118/2026",
        paragraphs: [
          {
            text: "IN THE COURT OF THE 3RD JOINT DISTRICT JUDGE, DHAKA. Title Suit No. 118 of 2026. Meghna Holdings Ltd. (Plaintiff) vs. Md. Habibur Rahman & Ors. (Defendants).",
          },
        ],
      },
      {
        page: 2,
        title: "Order No. 07 dated 14.10.2026 — Injunction & Next Hearing Date",
        isCited: true,
        paragraphs: [
          {
            text: "Order No. 07, dated 14.10.2026: Both parties file hazira through learned Advocates. ",
            highlight:
              "Status quo in respect of possession and mutation of Schedule 'A' land be maintained till next date. Fix 24.11.2026 for peremptory hearing (P.H.) and filing of original mutation parcha.",
          },
          {
            text: "Muhuri Handover Note: Original Namjari Khatian certified copy must be collected from AC (Land) office before 20 Nov 2026.",
          },
        ],
      },
      {
        page: 3,
        title: "Judge Signature & Certified Copy Seal",
        paragraphs: [
          {
            text: "Certified copy issued on 15.10.2026 · Folio stamp verified · Logged into Nothighor Cause List by Muhuri Kamal Uddin.",
          },
        ],
      },
    ],
  },
  {
    id: "mutation-khatian",
    name: "Namjari_Khatian_Dispute.pdf",
    type: "Land Record",
    pages: 4,
    size: "610 KB",
    status: "BLDI OCR Ready",
    reviewStatus: "PENDING",
    passagesCount: 12,
    uploadedAt: "16 Oct 2026",
    defaultPage: 1,
    extractedPages: [
      {
        page: 1,
        title: "AC (Land) Mutation Case No. 1924/2024-25 — Contradiction Flagged",
        isCited: true,
        paragraphs: [
          {
            text: "Mutation Khatian No. 1204 records Defendant No. 1 against Dag No. 614 based on an unregistered bainapatra dated 02.04.2021. ",
            highlight:
              "Discrepancy flagged: Registered Saf Kabala Deed No. 4412/2019 (p.3) transferred full 8.50 decimals of Dag No. 614 two years earlier on 18.08.2019.",
          },
          {
            text: "Human Review Required: Pending Advocate verification before attaching to supplementary affidavit.",
          },
        ],
      },
    ],
  },
  {
    id: "plaint-v3",
    name: "Plaint_Title_Suit_v3.pdf",
    type: "Case Document",
    pages: 16,
    size: "540 KB",
    status: "BLDI OCR Ready",
    reviewStatus: "VERIFIED",
    passagesCount: 41,
    uploadedAt: "12 Oct 2026",
    defaultPage: 1,
    extractedPages: [
      {
        page: 1,
        title: "Plaint under Order VII Rule 1 CPC & Section 42 Specific Relief Act",
        isCited: true,
        paragraphs: [
          {
            text: "Suit for declaration of title, cancellation of fraudulent mutation record, and permanent injunction valued at BDT 1,45,00,000.",
          },
          {
            text: "",
            highlight:
              "Version v3 Approved by Senior Advocate M. Rahman · Court fee calculated under Court-fees Act 1870.",
          },
        ],
      },
    ],
  },
  {
    id: "vakalatnama-signed",
    name: "Vakalatnama_Executed.pdf",
    type: "Identity & Auth",
    pages: 2,
    size: "290 KB",
    status: "BLDI OCR Ready",
    reviewStatus: "VERIFIED",
    passagesCount: 5,
    uploadedAt: "10 Oct 2026",
    defaultPage: 1,
    extractedPages: [
      {
        page: 1,
        title: "Executed Vakalatnama — Dhaka Bar Association Welfare Stamp",
        isCited: true,
        paragraphs: [
          {
            text: "",
            highlight:
              "Executed by Managing Director of Meghna Holdings Ltd. in favour of Adv. M. Rahman & Adv. Farhana Akter · Bar Association stamp affixed.",
          },
        ],
      },
    ],
  },
  {
    id: "written-statement",
    name: "Defendant_Written_Statement.pdf",
    type: "Pleading",
    pages: 9,
    size: "880 KB",
    status: "BLDI OCR Ready",
    reviewStatus: "PENDING",
    passagesCount: 24,
    uploadedAt: "17 Oct 2026",
    defaultPage: 4,
    extractedPages: [
      {
        page: 4,
        title: "Paragraph 11 — Defendant's Plea on Possession & Mutation",
        isCited: true,
        paragraphs: [
          {
            text: "",
            highlight:
              "Defendant No. 1 claims mutation vide Case No. 1924/2024-25 confers valid title, omitting any mention of prior registered Deed No. 4412/2019.",
          },
        ],
      },
    ],
  },
];

export const REFERENCE_COPY = {
  en: {
    skipToContent: "Skip to main content",
    nav: {
      links: [
        { label: "Product", href: "/product" },
        { label: "AI Intelligence", href: "/ai-document-intelligence" },
        { label: "For Muhuris", href: "/for-muhuris" },
        { label: "For Chambers", href: "/for-chambers" },
        { label: "Pricing", href: "/pricing" },
      ],
      mobileExtra: [
        { label: "For Lawyers", href: "/for-lawyers" },
        { label: "Security", href: "/security" },
        { label: "About", href: "/about" },
      ],
      login: "Sign in",
      loginHref: "/login",
      bookDemo: "Book a demo",
      bookDemoHref: "/contact",
    },
    hero: {
      eyebrow: "Built for Bangladesh",
      h1Lead: ["Every", "case,", "every", "document"],
      h1Muted: ["one", "intelligent", "workspace"],
      fullH1: "Every case, every document — one intelligent workspace",
      subcopy:
        "Connect Advocates, Muhuris and chamber records — with Bangla OCR, daily cause lists and page-cited legal intelligence.",
      primaryCta: "Open chamber workspace",
      primaryHref: "/login",
      secondaryCta: "Book a chambers demo",
      secondaryHref: "/contact",
      microLeft: "For Muhuris (মুহুরি), Advocates and Law Chambers in Bangladesh.",
      microRight: "AI assists — Advocate verifies",
      cards: [
        {
          id: "c1",
          theme: "lime",
          icon: "sparkles",
          label: "Bangla BLDI Search",
          body: "গত মাসে আপলোড করা ধানমন্ডি মৌজার খতিয়ান ও দলিল দেখাও",
          left: "0%",
          top: "26%",
          zIndex: 2,
          rotate: -11,
          floatDur: "8.5s",
          floatDelay: "0s",
          floatDist: "-7px",
          parallaxBase: -57,
        },
        {
          id: "c2",
          theme: "white",
          icon: "check",
          label: "LDMS · Advocate Verified",
          body: "Saf Kabala Deed #4412 · p.3",
          bodyIsCite: true,
          footer: "RS Khatian 418 · Dag 614 · SHA-256 locked",
          left: "20%",
          top: "10%",
          zIndex: 4,
          rotate: -5,
          floatDur: "7s",
          floatDelay: "0.6s",
          floatDist: "-12px",
          parallaxBase: -42,
        },
        {
          id: "c3",
          theme: "white",
          icon: "alert",
          label: "Chain of Title — Flag",
          body: "Unregistered 2021 mutation conflicts with 2019 registered deed",
          footer: "Needs Advocate review",
          left: "40%",
          top: "0%",
          zIndex: 6,
          rotate: 0,
          floatDur: "9s",
          floatDelay: "1.2s",
          floatDist: "-7px",
          parallaxBase: -28,
        },
        {
          id: "c4",
          theme: "ink",
          icon: "calendar",
          label: "Title Suit No. 118/2026",
          body: "3rd Joint District Judge, Dhaka",
          footer: "Next date — 24 Nov · P.H.",
          left: "60%",
          top: "10%",
          zIndex: 5,
          rotate: 5,
          floatDur: "7.8s",
          floatDelay: "1.8s",
          floatDist: "-12px",
          parallaxBase: -28,
        },
        {
          id: "c5",
          theme: "white",
          icon: "file",
          label: "Muhuri Handover Task",
          body: "Collect certified Namjari parcha from AC (Land) before 20 Nov…",
          left: "80%",
          top: "26%",
          zIndex: 3,
          rotate: 11,
          floatDur: "8s",
          floatDelay: "2.4s",
          floatDist: "-7px",
          parallaxBase: -42,
        },
      ] as HeroCardItem[],
    },
    film: {
      eyebrow: "Watch Nothighor work",
      h2: "From scattered paper files to one chamber OS",
      subcopy:
        "How a Bangladeshi chamber registers a matter, scans Bangla deeds, verifies citations and runs its daily cause list.",
      tapForSound: "Tap for sound",
      soundOn: "Sound on",
      durationSec: 96,
      captionNote: "Interactive product walkthrough with built-in captions — plays cleanly with sound off.",
    },
    filmExplained: {
      eyebrow: "The operating system, in short",
      h2: "Four pillars of daily chamber work",
      subcopy:
        "Not a generic AI chat box. Nothighor connects the clerk at court, the junior drafting at chambers, and the senior arguing at the bench.",
      cards: [
        {
          num: "01",
          title: "Unified Case & Client Core",
          body: "Every client, party, court name, filing number and assigned Advocate + Muhuri organized in one chamber-isolated PostgreSQL workspace.",
          chips: ["Clients", "Cases", "Parties", "Stage History"],
        },
        {
          num: "02",
          title: "11-Table LDMS Document Vault",
          body: "Immutable originals, v1 → v2 → v3 version control, SHA-256 checksums, private UUID storage and short-lived presigned previews.",
          chips: ["Plaints", "Order Sheets", "Khatian & Deeds", "Vakalatnama"],
        },
        {
          num: "03",
          title: "Advocate–Muhuri Coordination",
          body: "Daily cause lists, one-tap post-hearing next-date updates, assignable court tasks and Lawyer verification queues.",
          chips: ["Daily Diary", "Next Date Sync", "Prep Tasks", "Sign-Off Queue"],
        },
        {
          num: "04",
          title: "Bangla Document Intelligence",
          body: "Bilingual Bangla/English OCR, entity extraction with bounding-box confidence, and page-cited case briefs.",
          chips: ["Bangla OCR", "Entity Sync", "Hybrid Search", "Page Citations"],
        },
      ],
      trust: {
        eyebrow: "Why chambers trust Nothighor",
        headline: "Every extraction cites its page — nothing overwrites your record unverified.",
        body: "AI never silently alters a hearing date or case number. Click any extracted field to open the exact scanned Bangla or English page with the passage highlighted, then approve it with one click.",
        cta: "Open live workspace",
        ctaHref: "/login",
        stats: [
          { value: "125", label: "passages OCR'd and indexed across the active suit bundle" },
          { value: "1 click", label: "from any extracted entity or date to the scanned page" },
          { value: "0", label: "legal records overwritten without human confirmation" },
        ],
      },
      disclaimer:
        "Operational and document intelligence software for legal professionals. Nothighor is not a law firm and never provides legal advice.",
    },
    marquee: {
      eyebrow: "Built around the statutes, codes and instruments of Bangladeshi practice",
      items: [
        { name: "Constitution of Bangladesh", cite: "Const. 1972" },
        { name: "Code of Civil Procedure 1908", cite: "Act V of 1908" },
        { name: "Code of Criminal Procedure 1898", cite: "Act V of 1898" },
        { name: "Penal Code 1860", cite: "Act XLV of 1860" },
        { name: "Evidence Act 1872", cite: "Act I of 1872" },
        { name: "Specific Relief Act 1877", cite: "Act I of 1877" },
        { name: "Transfer of Property Act 1882", cite: "Act IV of 1882" },
        { name: "Registration Act 1908", cite: "Act XVI of 1908" },
        { name: "State Acquisition & Tenancy Act 1950", cite: "Act XXVIII of 1951" },
        { name: "Negotiable Instruments Act 1881", cite: "Act XXVI of 1881" },
        { name: "Artha Rin Adalat Ain 2003", cite: "Act VIII of 2003" },
        { name: "Contract Act 1872", cite: "Act IX of 1872" },
        { name: "Limitation Act 1908", cite: "Act IX of 1908" },
        { name: "Court-fees Act 1870", cite: "Act VII of 1870" },
        { name: "Stamp Act 1899", cite: "Act II of 1899" },
        { name: "Companies Act 1994", cite: "Act XVIII of 1994" },
        { name: "Bangladesh Labour Act 2006", cite: "Act XLII of 2006" },
        { name: "Muslim Family Laws Ordinance 1961", cite: "Ord. VIII of 1961" },
        { name: "Arbitration Act 2001", cite: "Act I of 2001" },
        { name: "Real Estate Development Act 2010", cite: "Act LII of 2010" },
      ],
    },
    gap: {
      eyebrow: "The problem",
      h2: "Legal work shouldn't live across paper diaries, folders and WhatsApp",
      subcopy:
        "When cause lists sit in a pocket notebook and scanned deeds sit in chat threads, hours vanish before argument preparation even begins.",
      cards: [
        {
          icon: "fileWarning",
          title: "Scattered case files & versions",
          body: "Plaints, order sheets, khatians and client IDs end up split across desktop folders, USB drives and photocopies — nobody is sure which draft was actually filed.",
        },
        {
          icon: "eyeOff",
          title: "Unsearchable Bangla court scans",
          body: "Low-DPI mobile photos of Bangla deeds, namjari parchas and handwritten order endorsements cannot be searched by ordinary office software.",
        },
        {
          icon: "gavel",
          title: "Fragile Advocate–Muhuri handovers",
          body: "When a hearing adjourns at 2:30 PM in Judge Court, verbal or WhatsApp next-date updates get buried before the evening chamber briefing.",
        },
        {
          icon: "globe",
          title: "Generic AI lacks chamber guardrails",
          body: "Standalone chatbots guess foreign law, ignore chamber role permissions, and have no connection to your actual case diary or verified document vault.",
        },
      ],
    },
    capabilities: {
      eyebrow: "Core modules",
      h2: "Five connected engines for everyday chamber operations",
      subcopy:
        "Designed specifically for the daily rhythm between Senior Advocates, Associates and Muhuris across Bangladeshi courts.",
      tabs: [
        {
          id: "bldi",
          tabLabel: "Bangla OCR & BLDI",
          h3: "Scanned Bangla deeds and order sheets, understood page by page",
          body: "Upload mobile scans or PDFs of Saf Kabala deeds, RS/BS khatians and court orders. Nothighor extracts bilingual text, confidence scores and structured entities for human review.",
          bullets: [
            "Mixed Bangla + English OCR tuned for legal scans",
            "Extracts Case No., Court, Parties, Dates and Khatian/Dag numbers",
            "Mandatory human approval before syncing to live case fields",
          ],
          figCaptionLeft: "Saf_Kabala_Deed_4412.pdf — Extracted fields",
          figCaptionRight: "BLDI preview",
          steps: [
            {
              num: "01",
              text: "Document Type: Saf Kabala Sale Deed (#4412/2019, Tejgaon Sub-Registry) · Confidence 97%.",
            },
            {
              num: "02",
              text: "Schedule: Mouza Dhanmondi, RS Khatian 418, BS Khatian 809, Dag 614 (8.50 Decimals).",
            },
            {
              num: "03",
              text: "Status: PENDING REVIEW — awaiting Advocate sign-off before syncing to Title Suit 118/2026.",
            },
          ],
          citations: ["Page 3 · Schedule", "Registration Act 1908, s.17"],
        },
        {
          id: "ldms",
          tabLabel: "LDMS Document Vault",
          h3: "Three independent document states — never a messy file drop",
          body: "Every upload is validated by MIME type and SHA-256 checksum, stored under private UUID keys, and tracked across Processing, Review and Lifecycle states independently.",
          bullets: [
            "Immutable v1 → v2 → v3 version history with uploader audit",
            "Advocate VERIFIED / NEEDS_CORRECTION approval workflow",
            "Expiring presigned URLs — zero public storage links",
          ],
          figCaptionLeft: "Plaint_Title_Suit_v3.pdf — Lifecycle state",
          figCaptionRight: "LDMS vault",
          steps: [
            { num: "01", text: "v1 Uploaded by Muhuri Kamal Uddin (Scanned draft, 10 Oct)." },
            { num: "02", text: "v2 Revised by Associate Adv. Nusrat (Schedule & valuation updated, 11 Oct)." },
            { num: "03", text: "v3 Marked VERIFIED & ACTIVE by Senior Adv. M. Rahman for filing." },
          ],
          citations: ["OCR: COMPLETED", "REVIEW: VERIFIED", "LIFECYCLE: ACTIVE"],
        },
        {
          id: "causelist",
          tabLabel: "Cause List & Dates",
          h3: "Today, Tomorrow, This Week and Overdue — mobile-ready at court",
          body: "Muhuris see their exact court-room run list in the morning and log the judge's next date in ten seconds right outside the courtroom.",
          bullets: [
            "Filtered daily diary by Court, Bench, Advocate or Muhuri",
            "One-step outcome & Next Date entry updates the entire chamber",
            "Automated reminders for upcoming hearings and filing deadlines",
          ],
          figCaptionLeft: "Daily Cause List — Dhaka Courts",
          figCaptionRight: "live diary",
          steps: [
            {
              num: "01",
              text: "Title Suit 118/2026 — 3rd Joint District Judge, Room 402 — Peremptory Hearing (24 Nov).",
            },
            {
              num: "02",
              text: "Artha Rin Suit 214/2026 — Artha Rin Adalat No. 3 — Written Statement filing.",
            },
            {
              num: "03",
              text: "C.R. Case 892/2026 (s.138 NI Act) — CMM Court, Dhaka — Summons return check.",
            },
          ],
          citations: ["Court Date Tracker", "Auto-reminder active"],
        },
        {
          id: "collaboration",
          tabLabel: "Lawyer–Muhuri Tasks",
          h3: "One chamber, one shared understanding of every matter",
          body: "Assign certified-copy collection, stamp calculation or document review directly inside the case workspace, complete with due dates and an immutable activity timeline.",
          bullets: [
            "Tasks linked directly to specific cases and LDMS documents",
            "Role-scoped permissions for Admin, Advocate, Muhuri and Client",
            "Chronological case timeline recording every upload, edit and approval",
          ],
          figCaptionLeft: "Title Suit 118/2026 — Active handover",
          figCaptionRight: "shared tasks",
          steps: [
            {
              num: "01",
              text: "Muhuri Kamal uploaded Order_Sheet_14_Oct.pdf and entered Next Date: 24 Nov 2026.",
            },
            {
              num: "02",
              text: "Adv. Farhana assigned task: “Collect certified Namjari parcha from AC (Land)”.",
            },
            {
              num: "03",
              text: "Activity timeline logged approval & scheduled 48-hour pre-hearing prep alert.",
            },
          ],
          citations: ["Assigned: Muhuri", "Audit trail immutable"],
        },
        {
          id: "search",
          tabLabel: "Bilingual Smart Search",
          h3: "Search in Bangla, English or Banglish across every OCR'd page",
          body: "Hybrid PostgreSQL trigram + pgvector semantic search finds the exact deed, order sheet or case note — strictly filtered by your chamber's RLS permissions.",
          bullets: [
            "Natural Bangla & English queries across cases, notes and OCR pages",
            "Handles Bangla spelling variations and section citations",
            "Zero cross-chamber leakage enforced at PostgreSQL RLS layer",
          ],
          figCaptionLeft: "“ধানমন্ডি মৌজার দাগ ৬১৪ সংক্রান্ত দলিল ও আদেশ”",
          figCaptionRight: "hybrid search",
          steps: [
            {
              num: "01",
              text: "Saf_Kabala_Deed_4412.pdf (Page 3) — “আর.এস. খতিয়ান নং ৪১৮ ... দাগ নং ৬১৪, ৮.৫০ অযুতাংশ”.",
            },
            {
              num: "02",
              text: "Order_Sheet_14_Oct.pdf (Page 2) — Status quo order covering Schedule 'A' Dag 614.",
            },
          ],
          citations: ["pgvector + pg_trgm", "RLS tenant-scoped"],
        },
      ] as CapabilityTab[],
    },
    howItWorks: {
      eyebrow: "How it works",
      h2: "Register, verify, coordinate",
      steps: [
        {
          num: "01",
          title: "Open the client & case workspace",
          body: "Record client contacts, opposing parties, court forum and filing number once, and assign both the responsible Advocate and Muhuri.",
        },
        {
          num: "02",
          title: "Upload scans to the LDMS vault",
          body: "Drop PDFs or court photos into structured categories. BLDI runs Bangla/English OCR and highlights extracted dates and entities for review.",
        },
        {
          num: "03",
          title: "Run hearings & handovers seamlessly",
          body: "Track daily cause lists on mobile or desktop, log post-hearing next dates in seconds, and keep every draft verified before court.",
        },
      ],
    },
    caseIntel: {
      eyebrow: "End-to-end workflow",
      h2: "Connected Legal Operations from Intake to Hearing",
      subcopy:
        "Every step in Nothighor feeds the next — linking client profiles, LDMS versions, Bangla OCR extractions and court-date reminders.",
      steps: [
        {
          num: "01",
          title: "Create a client",
          body: "Store client profile, phone numbers, NID/company particulars and linked matters.",
        },
        {
          num: "02",
          title: "Register the case",
          body: "Set case number, court, bench, parties, stage and assigned Advocate & Muhuri.",
        },
        {
          num: "03",
          title: "Upload legal documents",
          body: "Store plaints, deeds, khatians and order sheets privately with version control.",
        },
        {
          num: "04",
          title: "Extract with BLDI",
          body: "OCR Bangla and English pages, extract key entities and flag contradictions.",
        },
        {
          num: "05",
          title: "Verify & track dates",
          body: "Advocate verifies findings, syncs court dates, and assigns next hearing tasks.",
        },
      ],
      returnsLabel: "What every case workspace keeps connected",
      chips: [
        "Daily cause list",
        "Versioned LDMS files",
        "Bangla OCR pages",
        "Page-cited entities",
        "Title discrepancies",
        "Advocate sign-off",
        "Muhuri prep tasks",
        "Immutable audit feed",
      ],
      cta: "Launch live workspace",
      ctaHref: "/login",
    },
    workspace: {
      eyebrow: "Inside Nothighor",
      h2: "The chamber workspace, wired to live data",
      subcopy:
        "Explore the exact modules your Advocates and Muhuris use daily — click any document or citation chip below to inspect page-level evidence.",
      openCta: "Sign in to live app",
      openHref: "/login",
      views: [
        {
          id: "dashboard",
          pill: "Chamber dashboard",
          title: "Chamber dashboard",
          caption: "Today's hearings, active cases, LDMS review queue and pending Muhuri tasks at a glance.",
        },
        {
          id: "case",
          pill: "Case workspace",
          title: "Case workspace",
          caption: "Court forum, parties, assigned Advocate & Muhuri, hearings and linked documents in one record.",
        },
        {
          id: "documents",
          pill: "LDMS document vault",
          title: "LDMS document vault",
          caption: "Independent OCR and Advocate verification badges — click any file to open extracted pages.",
        },
        {
          id: "analysis",
          pill: "BLDI case brief",
          title: "BLDI case brief",
          caption: "Page-cited bilingual summary flagging deed-to-mutation contradictions for Advocate review.",
        },
        {
          id: "sources",
          pill: "Page-cited verification",
          title: "Page-cited verification",
          caption: "Compare conflicting deed and mutation claims side by side against the highlighted source page.",
        },
      ],
    },
    firms: {
      eyebrow: "For law chambers",
      h2: "Built for how a Bangladeshi chamber actually runs",
      subcopy:
        "A senior partner takes instructions, an associate drafts, a muhuri files and checks the cause list, and another colleague covers a sudden bench call. Nothighor keeps everyone on the same record.",
      cta: "Explore chamber controls",
      ctaHref: "/for-chambers",
      cards: [
        {
          icon: "users",
          title: "Roles tailored to the chamber",
          body: "Dedicated RBAC for Chamber Admin, Advocate, Muhuri and Authorized Client — each seeing only what their role permits.",
        },
        {
          icon: "shieldCheck",
          title: "Strict multi-tenant RLS isolation",
          body: "Every query is enforced at PostgreSQL Row-Level Security so Chamber A can never list, search or download Chamber B's files.",
        },
        {
          icon: "bookMarked",
          title: "Versioned LDMS & approval gates",
          body: "Muhuris upload scans and drafts; Advocates mark documents VERIFIED or NEEDS_CORRECTION without overwriting originals.",
        },
        {
          icon: "arrowLeftRight",
          title: "Post-hearing handover without WhatsApp",
          body: "Next hearing dates, order notes and certified-copy tasks update the chamber diary immediately from court.",
        },
        {
          icon: "scrollText",
          title: "Append-only immutable audit logs",
          body: "Database triggers prevent tampering or deletion of audit entries across case edits, uploads, downloads and role changes.",
        },
        {
          icon: "flaskConical",
          title: "Bilingual templates & pilot onboarding",
          body: "Start with a live docket pilot — load your chamber's standard notices and petitions with dedicated Bangla/English setup.",
        },
      ],
    },
    practiceAreas: {
      eyebrow: "Bangladesh dockets",
      h2: "Built for the matters that fill Bangladeshi courts",
      subcopy: "From District Judge land litigation and Artha Rin recovery to High Court writ bundles.",
      tryLabel: "Sample chamber workflow",
      cards: [
        {
          title: "Land, title & mutation",
          body: "Declaratory title suits, partition, preemption and CS → SA → RS → BS khatian & deed chain-of-title verification.",
          chips: ["Specific Relief Act 1877", "SAT Act 1950"],
          prompt: "“Extract all Khatian, Dag and deed numbers across these 6 scanned Bangla deeds and flag any break.”",
        },
        {
          title: "Banking & Artha Rin",
          body: "Loan recovery plaints, mortgage schedule audits, s.12 auction compliance and execution tracking across Artha Rin Adalats.",
          chips: ["Artha Rin Adalat Ain 2003", "Registration Act 1908"],
          prompt: "“Cross-check the mortgaged land schedule in the facility agreement against the registered mortgage deed.”",
        },
        {
          title: "Cheque dishonour (s.138)",
          body: "Dishonour memo intake, 30-day statutory notice tracking, 30-day payment window and 1-month C.R. complaint deadlines.",
          chips: ["NI Act 1881, s.138", "NI Act 1881, s.141(b)"],
          prompt: "“Generate a statutory s.138 notice draft from the uploaded bank return memo and calculate filing dates.”",
        },
        {
          title: "Civil & commercial contracts",
          body: "Injunction applications, money suits, joint ventures and clause risk review under Bangladeshi contract and company law.",
          chips: ["CPC 1908", "Contract Act 1872"],
          prompt: "“Flag indemnity, stamp duty and foreign jurisdiction risks in this 40-page supply agreement.”",
        },
        {
          title: "Criminal & bail petitions",
          body: "FIR and seizure-list OCR, magistrate remand dates, Sessions bail petitions and witness examination schedules.",
          chips: ["CrPC 1898, ss.497–498", "Penal Code 1860"],
          prompt: "“Summarize key dates and contradictions between the FIR and seizure list with page citations.”",
        },
        {
          title: "Labour, family & writ matters",
          body: "Labour Court termination disputes, Family Court dower/maintenance suits and High Court Division writ annexure bundles.",
          chips: ["Bangladesh Labour Act 2006", "Const. art. 102"],
          prompt: "“Index all 18 annexures in this writ petition bundle and prepare a chronological date chart.”",
        },
      ],
    },
    bento: {
      eyebrow: "Architecture by the numbers",
      h2: "Engineered as a complete legal operating system",
      indicativeBadge: "Live architecture",
      indicativeTitle: "Verified in Nothighor production database schema",
      card1Label: "RLS-protected PostgreSQL tables powering tenancy, cases, LDMS, BLDI and immutable audits",
      card1Chips: [
        "organizations",
        "cases & hearings",
        "documents (11 LDMS tables)",
        "document_extractions",
        "tasks & timeline",
        "audit_logs",
      ],
      card1MoreHref: "/security",
      card2Stat: "বাংলা / EN",
      card2Label: "Full bilingual interface, OCR pipeline and hybrid pgvector smart search",
      card3Label: "Independent LDMS document states (Processing, Review, Lifecycle)",
      card4Label: "Max encrypted file upload size per version via private signed storage URLs",
    },
    testimonials: {
      eyebrow: "Who Nothighor serves",
      h2: "Muhuris, Advocates, Chamber Admins — and the clients they represent",
      honestyNote:
        "The scenarios below are illustrative user workflow composites showing how each role operates inside Nothighor — never fabricated celebrity endorsements.",
      badge: "Illustrative",
      badgeTitle: "Role workflow composite",
      items: [
        {
          quote:
            "At 10 AM in Dhaka Judge Court I open Nothighor on my phone, check all six rooms on today's cause list, and enter the next dates right after hearing — no evening diary copying.",
          name: "Kamal Uddin",
          role: "Senior Muhuri, District Judge Court, Dhaka",
        },
        {
          quote:
            "Before signing a plaint or affidavit, I see every version in LDMS and click straight from an AI-extracted khatian number to page 3 of the scanned Bangla deed.",
          name: "Adv. Farhana Akter",
          role: "Advocate, Supreme Court of Bangladesh",
        },
        {
          quote:
            "Handover used to break whenever a junior fell ill before a hearing. Now the order sheets, prep tasks and client notes live on the matter page instead of scattered chats.",
          name: "Barrister M. Rahman",
          role: "Managing Partner, Commercial Chambers, Motijheel",
        },
        {
          quote:
            "Searching a 60-page scanned bundle in Bangla used to take half an afternoon. Hybrid smart search takes me straight to the exact clause and page number.",
          name: "Adv. Nusrat Jahan",
          role: "Associate Advocate, Judge Court, Chattogram",
        },
        {
          quote:
            "Strict role permissions mean clerks can upload order sheets and update filing tasks while sensitive settlement drafts remain restricted to assigned advocates.",
          name: "Tanvir Hasan",
          role: "Chamber Administrator, Corporate Practice, Dhaka",
        },
        {
          quote:
            "Instead of calling the muhuri every week for my next hearing date or certified copy, I can view only the specific documents my advocate has shared with me.",
          name: "S. Chowdhury",
          role: "Authorized Chamber Client, Sylhet",
        },
      ],
    },
    pricing: {
      eyebrow: "Pricing",
      h2: "Transparent plans built for Bangladesh law chambers",
      subcopy: "Configurable seat & AI credit tiers in BDT — start free or run a 30-day live chamber pilot.",
      monthlyLabel: "Monthly",
      annualLabel: "Annual",
      saveBadge: "Save ~20%",
      plans: [
        {
          id: "starter",
          name: "Starter",
          priceAnnual: "Free",
          priceMonthly: "Free",
          billingNote: "free forever · solo evaluation",
          subtitle: "For an individual practitioner or muhuri testing digital cause lists and LDMS.",
          features: [
            "Up to 15 active cases",
            "2 seats (1 Advocate + 1 Muhuri)",
            "1 GB private encrypted LDMS vault",
            "25 BLDI Bangla/English OCR pages / mo",
          ],
          cta: "Start free workspace",
          href: "/login",
        },
        {
          id: "advocate",
          name: "Professional",
          priceAnnual: "৳1,500",
          priceMonthly: "৳1,900",
          unit: "/mo",
          billingNote: "per seat, per month",
          subtitle: "For busy independent advocates managing a full court diary and case archive.",
          features: [
            "Unlimited active cases & hearings",
            "Full 11-table LDMS version history",
            "300 BLDI OCR & entity extractions / mo",
            "Hybrid Bangla + English smart search",
            "DOCX & PDF template drafting",
          ],
          cta: "Open chamber account",
          href: "/login",
        },
        {
          id: "chambers",
          name: "Chambers",
          priceAnnual: "৳3,500",
          priceMonthly: "৳4,500",
          unit: "/mo",
          billingNote: "chamber bundle (up to 5 seats)",
          subtitle: "For law chambers coordinating Partners, Associates and Muhuris across courts.",
          features: [
            "Everything in Professional",
            "Role-based access (Admin, Advocate, Muhuri, Client)",
            "Advocate document verification & sign-off queue",
            "1,500 BLDI OCR pages + citation briefs / mo",
            "Immutable exportable chamber audit trail",
            "Priority onboarding in Bangla & English",
          ],
          cta: "Book a chambers demo",
          href: "/contact",
          highlighted: true,
        },
        {
          id: "enterprise",
          name: "Enterprise",
          priceAnnual: "Let's talk",
          priceMonthly: "Let's talk",
          billingNote: "custom chamber / bank legal unit",
          subtitle: "For large chambers, bank legal divisions and NGO legal aid networks.",
          features: [
            "Unlimited seats & custom storage quotas",
            "Custom precedent & template library setup",
            "Dedicated implementation & data migration",
            "Custom retention policies & SLA",
            "bKash / SSLCommerz / bank invoice billing",
          ],
          cta: "Contact our team",
          href: "/contact",
        },
      ] as PricingPlan[],
      vatFootnote: "Indicative BDT SaaS tiers excluding VAT. Additional BLDI OCR page packs available on demand.",
    },
    trustControls: {
      eyebrow: "Security & governance",
      h2: "Client confidentiality enforced in the database, not just the UI",
      subcopy:
        "Legal case files and land deeds demand strict multi-tenant isolation. Below we distinguish controls already active in Nothighor from planned enterprise attestations.",
      callout:
        "We never display unobtained security certifications. Controls marked “Implemented” are live in our PostgreSQL/Storage architecture today; “Planned” items mark upcoming enterprise roadmap controls.",
      plannedBadge: "Implemented",
      items: [
        {
          title: "PostgreSQL Row-Level Security (RLS) across all 66 tables",
          body: "Every case, client, hearing, document and AI extraction table enforces organizationmembership checks directly inside PostgreSQL.",
          status: "Implemented",
        },
        {
          title: "Private UUID object storage & short-lived signed URLs",
          body: "Files live in a private bucket under organizations/{org_id}/cases/{case_id}/... — never public URLs and never user-supplied filenames.",
          status: "Implemented",
        },
        {
          title: "Append-only immutable audit logs",
          body: "Database-level triggers block UPDATE and DELETE operations on audit_logs and document_audit_logs.",
          status: "Implemented",
        },
        {
          title: "Human-in-the-loop AI guardrail",
          body: "BLDI OCR and extracted entities remain marked PENDING until an authorized Advocate or Muhuri explicitly verifies them.",
          status: "Implemented",
        },
        {
          title: "No public model training on chamber files",
          body: "Uploaded client deeds, pleadings and chamber notes are strictly scoped to your tenant workspace.",
          status: "Implemented",
        },
        {
          title: "Enterprise SSO & regional residency attestation",
          body: "SAML/OIDC directory provisioning and formal third-party penetration attestation for institutional legal departments.",
          status: "Planned",
        },
      ],
    },
    faq: {
      eyebrow: "Questions",
      h2: "Frequently asked by Advocates and Muhuris",
      items: [
        {
          q: "What is Nothighor, and does it provide legal advice?",
          a: "Nothighor is a legal practice, document (LDMS), court-date and Bangla document intelligence operating system for law chambers. It is not a law firm, does not provide legal advice, and never predicts case outcomes. Every AI output is an administrative or research aid that a qualified Advocate must verify.",
        },
        {
          q: "How do Advocates and Muhuris (মুহুরি) work together in Nothighor?",
          a: "Each chamber workspace supports distinct roles: Chamber Admin, Advocate, Muhuri and Authorized Client. A Muhuri can register filings, upload court scans and update daily next dates from court, while an Advocate reviews documents, marks drafts VERIFIED, and assigns follow-up tasks.",
        },
        {
          q: "Can it read scanned Bangla legal documents and land khatians?",
          a: "Yes. Our Bangla Legal Document Intelligence (BLDI) pipeline processes Bangla, English and mixed-language PDFs or mobile photos — extracting page text, case numbers, dates, party names and Khatian/Dag particulars with confidence indicators and source page links.",
        },
        {
          q: "Will AI ever automatically overwrite my hearing dates or case numbers?",
          a: "Never. By strict architectural guardrail, all OCR and AI extractions are stored in staging tables (document_extractions) with a PENDING status. Nothing touches your verified case record or court diary unless you explicitly approve the sync.",
        },
        {
          q: "Who can access the documents uploaded by our chamber?",
          a: "Only authenticated members of your chamber permitted by role-based access control. Files are stored in a private encrypted bucket without public links, served exclusively via short-lived signed download URLs, and isolated at the PostgreSQL RLS layer.",
        },
        {
          q: "Is Nothighor easy for a Muhuri to use on a mobile phone at court?",
          a: "Yes. Nothighor is mobile-first and fully bilingual (বাংলা + English). Checking today's cause list or entering a post-hearing next date takes seconds on a 4G phone without complex technical menus.",
        },
        {
          q: "How does document versioning work when a plaint or petition is revised?",
          a: "Original uploads are never overwritten. Uploading a revised draft creates v2, v3, and so on with SHA-256 checksums, preserving the complete version history and Advocate review comments.",
        },
        {
          q: "Can our chamber test Nothighor before choosing a paid plan?",
          a: "Yes. You can create a free isolated chamber workspace immediately from the Sign In page, or book a guided 30-day pilot with our Dhaka onboarding team on a real matter.",
        },
      ],
    },
    finalCta: {
      h2: "Bring your chamber into one intelligent workspace",
      subcopy:
        "Connect your cases, documents, Advocates and Muhuris today — start free in sixty seconds or book a live chamber walkthrough.",
      primaryCta: "Open chamber workspace",
      primaryHref: "/login",
      secondaryCta: "Book a chambers demo",
      secondaryHref: "/contact",
      disclaimer:
        "Nothighor is a legal technology operating system for chambers and practitioners. It does not provide legal advice and creates no lawyer–client relationship.",
    },
    footer: {
      tagline: "The intelligent operating system connecting every part of legal work in Bangladesh.",
      location: "Dhaka, Bangladesh",
      email: "hello@nothighor.bd",
      columns: [
        {
          heading: "Product",
          links: [
            { label: "Platform Overview", href: "/product" },
            { label: "AI Document Intelligence", href: "/ai-document-intelligence" },
            { label: "Security & RLS", href: "/security" },
            { label: "Pricing", href: "/pricing" },
          ],
        },
        {
          heading: "Solutions",
          links: [
            { label: "For Muhuris (মুহুরি)", href: "/for-muhuris" },
            { label: "For Advocates", href: "/for-lawyers" },
            { label: "For Law Chambers", href: "/for-chambers" },
            { label: "Sign in to Workspace", href: "/login" },
          ],
        },
        {
          heading: "Company & Legal",
          links: [
            { label: "About Nothighor", href: "/about" },
            { label: "Book a Demo", href: "/contact" },
            { label: "Privacy Policy", href: "/en/legal/privacy" },
            { label: "Legal Disclaimer", href: "/en/legal/disclaimer" },
          ],
        },
      ],
      disclaimer:
        "Nothighor is a legal operations and document intelligence platform, not a law firm. AI outputs require verification by a qualified Advocate before filing or reliance.",
      copyrightLeft: "© 2026 Nothighor. All rights reserved.",
      copyrightRight: "Built in Dhaka for Bangladesh Law Chambers.",
    },
  },

  bn: {
    skipToContent: "মূল অংশে যান",
    nav: {
      links: [
        { label: "প্রোডাক্ট", href: "/product" },
        { label: "এআই ইন্টেলিজেন্স", href: "/ai-document-intelligence" },
        { label: "মুহুরিদের জন্য", href: "/for-muhuris" },
        { label: "চেম্বারের জন্য", href: "/for-chambers" },
        { label: "মূল্য", href: "/pricing" },
      ],
      mobileExtra: [
        { label: "আইনজীবীদের জন্য", href: "/for-lawyers" },
        { label: "নিরাপত্তা", href: "/security" },
        { label: "আমাদের সম্পর্কে", href: "/about" },
      ],
      login: "সাইন ইন",
      loginHref: "/login",
      bookDemo: "ডেমো বুক করুন",
      bookDemoHref: "/contact",
    },
    hero: {
      eyebrow: "বাংলাদেশের জন্য তৈরি",
      h1Lead: ["প্রতিটি", "মামলা,", "প্রতিটি", "দলিল,"],
      h1Muted: ["একটি", "বুদ্ধিমান", "ওয়ার্কস্পেস"],
      fullH1: "প্রতিটি মামলা, প্রতিটি দলিল, একটি বুদ্ধিমান ওয়ার্কস্পেস",
      subcopy:
        "আইনজীবী, মুহুরি ও চেম্বারের সব নথি এক প্ল্যাটফর্মে — বাংলা ওসিআর, ডেইলি কজ লিস্ট এবং পৃষ্ঠা-উদ্ধৃত আইনি বিশ্লেষণসহ।",
      primaryCta: "চেম্বার ওয়ার্কস্পেস খুলুন",
      primaryHref: "/login",
      secondaryCta: "চেম্বার ডেমো বুক করুন",
      secondaryHref: "/contact",
      microLeft: "বাংলাদেশের মুহুরি, অ্যাডভোকেট ও ল চেম্বারের জন্য নির্মিত।",
      microRight: "এআই সহায়ক — অ্যাডভোকেট যাচাইকারী",
      cards: [
        {
          id: "c1",
          theme: "lime",
          icon: "sparkles",
          label: "বাংলা BLDI সার্চ",
          body: "গত মাসে আপলোড করা ধানমন্ডি মৌজার খতিয়ান ও দলিল দেখাও",
          left: "0%",
          top: "26%",
          zIndex: 2,
          rotate: -11,
          floatDur: "8.5s",
          floatDelay: "0s",
          floatDist: "-7px",
          parallaxBase: -57,
        },
        {
          id: "c2",
          theme: "white",
          icon: "check",
          label: "LDMS · অ্যাডভোকেট যাচাইকৃত",
          body: "Saf Kabala Deed #4412 · p.3",
          bodyIsCite: true,
          footer: "আর.এস. খতিয়ান ৪১৮ · দাগ ৬১৪",
          left: "20%",
          top: "10%",
          zIndex: 4,
          rotate: -5,
          floatDur: "7s",
          floatDelay: "0.6s",
          floatDist: "-12px",
          parallaxBase: -42,
        },
        {
          id: "c3",
          theme: "white",
          icon: "alert",
          label: "মালিকানা সূত্র — সতর্কতা",
          body: "২০২১-এর নামজারির সাথে ২০১৯-এর রেজিস্ট্রিকৃত দলিলের অসামঞ্জস্য",
          footer: "অ্যাডভোকেটের পর্যালোচনা প্রয়োজন",
          left: "40%",
          top: "0%",
          zIndex: 6,
          rotate: 0,
          floatDur: "9s",
          floatDelay: "1.2s",
          floatDist: "-7px",
          parallaxBase: -28,
        },
        {
          id: "c4",
          theme: "ink",
          icon: "calendar",
          label: "স্বত্ব মামলা নং ১১৮/২০২৬",
          body: "৩য় যুগ্ম জেলা জজ আদালত, ঢাকা",
          footer: "পরবর্তী তারিখ — ২৪ নভেম্বর · চূড়ান্ত শুনানি",
          left: "60%",
          top: "10%",
          zIndex: 5,
          rotate: 5,
          floatDur: "7.8s",
          floatDelay: "1.8s",
          floatDist: "-12px",
          parallaxBase: -28,
        },
        {
          id: "c5",
          theme: "white",
          icon: "file",
          label: "মুহুরি ফলো-আপ কাজ",
          body: "২০ নভেম্বরের আগে এসি (ল্যান্ড) অফিস থেকে নামজারি পর্চার জাবেদা নকল সংগ্রহ…",
          left: "80%",
          top: "26%",
          zIndex: 3,
          rotate: 11,
          floatDur: "8s",
          floatDelay: "2.4s",
          floatDist: "-7px",
          parallaxBase: -42,
        },
      ] as HeroCardItem[],
    },
    film: {
      eyebrow: "নথিঘর কীভাবে কাজ করে",
      h2: "ছড়ানো কাগজপত্র থেকে একীভূত চেম্বার অপারেটিং সিস্টেমে",
      subcopy:
        "কীভাবে একটি বাংলাদেশি চেম্বার মামলা নিবন্ধন করে, বাংলা দলিল ওসিআর করে, উদ্ধৃতি যাচাই করে এবং দৈনিক কার্যতালিকা চালায়।",
      tapForSound: "শব্দ চালু করুন",
      soundOn: "শব্দ চালু",
      durationSec: 96,
      captionNote: "সাবটাইটেল ভেতরেই যুক্ত আছে, তাই শব্দ ছাড়াও পুরো ওয়ার্কফ্লো স্পষ্ট বোঝা যায়।",
    },
    filmExplained: {
      eyebrow: "সংক্ষেপে প্ল্যাটফর্ম",
      h2: "চেম্বারের প্রতিদিনের কাজের চারটি স্তম্ভ",
      subcopy:
        "সাধারণ কোনো চ্যাটবট নয় — আদালতের মুহুরি, চেম্বারের জুনিয়র ও বেঞ্চের সিনিয়র অ্যাডভোকেটকে যুক্ত করার পূর্ণাঙ্গ সিস্টেম।",
      cards: [
        {
          num: "০১",
          title: "একীভূত মামলা ও মক্কেল ব্যবস্থাপনা",
          body: "প্রতিটি মক্কেল, পক্ষ, আদালত, মামলা নম্বর এবং দায়িত্বপ্রাপ্ত অ্যাডভোকেট ও মুহুরি একটি সুরক্ষিত ওয়ার্কস্পেসে।",
          chips: ["মক্কেল", "মামলা", "পক্ষসমূহ", "পর্যায় ইতিহাস"],
        },
        {
          num: "০২",
          title: "১১-টেবিল LDMS দলিল ভল্ট",
          body: "অপরিবর্তনীয় মূল ফাইল, v1 → v2 → v3 সংস্করণ নিয়ন্ত্রণ, SHA-256 চেকসাম এবং মেয়াদযুক্ত প্রাইভেট ডাউনলোড লিংক।",
          chips: ["আরজি", "আদেশনামা", "খতিয়ান ও দলিল", "ওকালতনামা"],
        },
        {
          num: "০৩",
          title: "অ্যাডভোকেট–মুহুরি সমন্বয়",
          body: "ডেইলি কজ লিস্ট, শুনানি শেষেই এক ক্লিকে পরবর্তী তারিখ এন্ট্রি, কাজের দায়িত্ব ও অ্যাডভোকেট অনুমোদন কিউ।",
          chips: ["ডেইলি ডায়রি", "পরবর্তী তারিখ", "প্রস্তুতি কাজ", "অনুমোদন"],
        },
        {
          num: "০৪",
          title: "বাংলা দলিল ইন্টেলিজেন্স (BLDI)",
          body: "বাংলা ও ইংরেজি ওসিআর, কনফিডেন্স স্কোরসহ তথ্য নিষ্কাশন এবং পৃষ্ঠা-উদ্ধৃত মামলার সারসংক্ষেপ।",
          chips: ["বাংলা ওসিআর", "তথ্য যাচাই", "স্মার্ট সার্চ", "পৃষ্ঠা সূত্র"],
        },
      ],
      trust: {
        eyebrow: "কেন চেম্বারগুলো ভরসা করে",
        headline: "প্রতিটি তথ্যের সাথে থাকে মূল পৃষ্ঠার সূত্র — যাচাই ছাড়া কিছুই পাল্টায় না।",
        body: "এআই কখনোই নিজে থেকে মামলার তারিখ বা নম্বর পরিবর্তন করে না। যেকোনো নিষ্কাশিত তথ্যে ক্লিক করলেই স্ক্যান করা দলিলের ঠিক সেই পৃষ্ঠাটি হাইলাইটসহ খুলে যায়।",
        cta: "লাইভ ওয়ার্কস্পেস খুলুন",
        ctaHref: "/login",
        stats: [
          { value: "১২৫", label: "টি অনুচ্ছেদ ওসিআর ও সূচিবদ্ধ হয়েছে চলমান মামলার নথিগুচ্ছে" },
          { value: "১ ক্লিক", label: "যেকোনো তথ্য থেকে সরাসরি মূল স্ক্যান করা পৃষ্ঠায়" },
          { value: "০", label: "টি আইনি রেকর্ড মানুষের অনুমোদন ছাড়া পরিবর্তিত" },
        ],
      },
      disclaimer:
        "আইন পেশাজীবীদের দাপ্তরিক ও দলিল বিশ্লেষণ সহায়ক সফটওয়্যার। Nothighor কোনো ল ফার্ম নয় এবং আইনি পরামর্শ দেয় না।",
    },
    marquee: {
      eyebrow: "বাংলাদেশের আইনচর্চার মূল আইন, কার্যবিধি ও দলিল কাঠামোর সাথে সামঞ্জস্যপূর্ণ",
      items: [
        { name: "বাংলাদেশের সংবিধান", cite: "Const. 1972" },
        { name: "দেওয়ানি কার্যবিধি ১৯০৮", cite: "Act V of 1908" },
        { name: "ফৌজদারি কার্যবিধি ১৮৯৮", cite: "Act V of 1898" },
        { name: "দণ্ডবিধি ১৮৬০", cite: "Act XLV of 1860" },
        { name: "সাক্ষ্য আইন ১৮৭২", cite: "Act I of 1872" },
        { name: "সুনির্দিষ্ট প্রতিকার আইন ১৮৭৭", cite: "Act I of 1877" },
        { name: "সম্পত্তি হস্তান্তর আইন ১৮৮২", cite: "Act IV of 1882" },
        { name: "রেজিস্ট্রেশন আইন ১৯০৮", cite: "Act XVI of 1908" },
        { name: "রাষ্ট্রীয় অধিগ্রহণ ও প্রজাস্বত্ব আইন ১৯৫০", cite: "Act XXVIII of 1951" },
        { name: "হস্তান্তরযোগ্য দলিল আইন ১৮৮১", cite: "Act XXVI of 1881" },
        { name: "অর্থ ঋণ আদালত আইন ২০০৩", cite: "Act VIII of 2003" },
        { name: "চুক্তি আইন ১৮৭২", cite: "Act IX of 1872" },
        { name: "তামাদি আইন ১৯০৮", cite: "Act IX of 1908" },
        { name: "কোর্ট-ফি আইন ১৮৭০", cite: "Act VII of 1870" },
        { name: "স্ট্যাম্প আইন ১৮৯৯", cite: "Act II of 1899" },
        { name: "কোম্পানি আইন ১৯৯৪", cite: "Act XVIII of 1994" },
        { name: "বাংলাদেশ শ্রম আইন ২০০৬", cite: "Act XLII of 2006" },
        { name: "মুসলিম পারিবারিক আইন অধ্যাদেশ ১৯৬১", cite: "Ord. VIII of 1961" },
        { name: "সালিস আইন ২০০১", cite: "Act I of 2001" },
        { name: "রিয়েল এস্টেট উন্নয়ন আইন ২০১০", cite: "Act LII of 2010" },
      ],
    },
    gap: {
      eyebrow: "সমস্যাটি কোথায়",
      h2: "আইনি কাজ কাগজের ডায়েরি, ফোল্ডার আর হোয়াটসঅ্যাপে ছড়িয়ে থাকা উচিত নয়",
      subcopy:
        "যখন শুনানির তারিখ পকেটের ডায়েরিতে আর দলিলের ছবি চ্যাট থ্রেডে থাকে, তখন যুক্তি তৈরির আগেই মূল্যবান সময় হারিয়ে যায়।",
      cards: [
        {
          icon: "fileWarning",
          title: "ছড়ানো ফাইল ও সংস্করণের বিভ্রান্তি",
          body: "আরজি, আদেশনামা, খতিয়ান ও মক্কেলের কাগজ বিভিন্ন ফোল্ডার ও ফটোকপিতে ছড়িয়ে থাকায় কোন খসড়াটি চূড়ান্ত তা খুঁজতেই সময় নষ্ট হয়।",
        },
        {
          icon: "eyeOff",
          title: "স্ক্যান করা বাংলা দলিল খোঁজা দুষ্কর",
          body: "মোবাইলে তোলা বাংলা দলিল, নামজারি পর্চা বা হাতে লেখা আদেশের নোট সাধারণ সফটওয়্যারে লিখে খুঁজে বের করা যায় না।",
        },
        {
          icon: "gavel",
          title: "অ্যাডভোকেট–মুহুরি তথ্যের গ্যাপ",
          body: "দুপুরে কোর্টে শুনানি মুলতবি হওয়ার পর মৌখিক বা মেসেজে পাঠানো পরবর্তী তারিখ সন্ধ্যার ব্রিফিংয়ের আগেই হারিয়ে যায়।",
        },
        {
          icon: "globe",
          title: "সাধারণ এআই চেম্বারের নিয়ম বোঝে না",
          body: "সাধারণ চ্যাটবট বিদেশি আইনের অনুমান দেয় এবং আপনার চেম্বারের কজ লিস্ট বা যাচাইকৃত দলিল ভল্টের সাথে যুক্ত নয়।",
        },
      ],
    },
    capabilities: {
      eyebrow: "মূল মডিউলসমূহ",
      h2: "চেম্বারের প্রতিদিনের কাজের জন্য পাঁচটি সংযুক্ত ইঞ্জিন",
      subcopy:
        "সিনিয়র অ্যাডভোকেট, অ্যাসোসিয়েট এবং মুহুরিদের বাস্তব কাজের ধারাবাহিকতা মাথায় রেখে তৈরি।",
      tabs: [
        {
          id: "bldi",
          tabLabel: "বাংলা ওসিআর ও BLDI",
          h3: "স্ক্যান করা বাংলা দলিল ও আদেশনামা, পৃষ্ঠা ধরে বিশ্লেষণ",
          body: "সাফ কবলা দলিল, আরএস/বিএস খতিয়ান বা আদালতের আদেশের PDF ও ছবি আপলোড করুন। Nothighor কনফিডেন্স স্কোরসহ তথ্য বের করে যাচাইয়ের জন্য সাজিয়ে দেয়।",
          bullets: [
            "আইনি স্ক্যানের জন্য উপযোগী বাংলা ও ইংরেজি মিশ্র ওসিআর",
            "মামলা নং, আদালত, পক্ষ, তারিখ ও খতিয়ান/দাগ নম্বর নিষ্কাশন",
            "মামলার মূল রেকর্ডে যুক্ত করার আগে মানুষের অনুমোদন বাধ্যতামূলক",
          ],
          figCaptionLeft: "Saf_Kabala_Deed_4412.pdf — নিষ্কাশিত তথ্য",
          figCaptionRight: "BLDI প্রিভিউ",
          steps: [
            {
              num: "01",
              text: "দলিলের ধরন: সাফ কবলা দলিল (#৪৪১২/২০১৯, তেজগাঁও সাব-রেজিস্ট্রি) · কনফিডেন্স ৯৭%।",
            },
            {
              num: "02",
              text: "তফসিল: মৌজা ধানমন্ডি, আরএস খতিয়ান ৪১৮, বিএস ৮০৯, দাগ ৬১৪ (৮.৫০ শতাংশ)।",
            },
            {
              num: "03",
              text: "অবস্থা: PENDING REVIEW — স্বত্ব মামলা ১১৮/২০২৬-এ সিঙ্ক করার আগে অ্যাডভোকেটের অনুমোদন প্রয়োজন।",
            },
          ],
          citations: ["পৃষ্ঠা ৩ · তফসিল", "Registration Act 1908, s.17"],
        },
        {
          id: "ldms",
          tabLabel: "LDMS দলিল ভল্ট",
          h3: "তিনটি স্বতন্ত্র স্ট্যাটাস — কখনোই এলোমেলো ফাইল আপলোডার নয়",
          body: "প্রতিটি ফাইল SHA-256 চেকসামসহ প্রাইভেট UUID স্টোরেজে থাকে এবং Processing, Review ও Lifecycle অবস্থা আলাদাভাবে ট্র্যাক হয়।",
          bullets: [
            "অপরিবর্তনীয় v1 → v2 → v3 সংস্করণ ইতিহাস",
            "অ্যাডভোকেটের VERIFIED / NEEDS_CORRECTION অনুমোদন ধাপ",
            "স্বল্পমেয়াদি সাইনড ডাউনলোড লিংক — কোনো পাবলিক লিংক নেই",
          ],
          figCaptionLeft: "Plaint_Title_Suit_v3.pdf — দলিলের অবস্থা",
          figCaptionRight: "LDMS ভল্ট",
          steps: [
            { num: "01", text: "v1 আপলোড করেছেন মুহুরি কামাল উদ্দিন (স্ক্যান খসড়া, ১০ অক্টোবর)।" },
            { num: "02", text: "v2 সংশোধন করেছেন অ্যাডভোকেট নুসরাত (তফসিল ও মূল্যমান হালনাগাদ)।" },
            { num: "03", text: "v3 দাখিলের জন্য VERIFIED ও ACTIVE করেছেন সিনিয়র অ্যাডভোকেট এম. রহমান।" },
          ],
          citations: ["OCR: COMPLETED", "REVIEW: VERIFIED", "LIFECYCLE: ACTIVE"],
        },
        {
          id: "causelist",
          tabLabel: "কজ লিস্ট ও তারিখ",
          h3: "আজ, আগামীকাল, এই সপ্তাহ ও বকেয়া — আদালতে বসেই মোবাইলে",
          body: "মুহুরিরা সকালে কোর্ট রুম অনুযায়ী শুনানির তালিকা দেখেন এবং শুনানি শেষেই দশ সেকেন্ডে পরবর্তী তারিখ এন্ট্রি করেন।",
          bullets: [
            "আদালত, বেঞ্চ, অ্যাডভোকেট বা মুহুরি অনুযায়ী ডেইলি ডায়রি",
            "এক ধাপে ফলাফল ও পরবর্তী তারিখ এন্ট্রিতে পুরো চেম্বার আপডেট",
            "আসন্ন শুনানি ও দাখিলের স্বয়ংক্রিয় রিমাইন্ডার",
          ],
          figCaptionLeft: "ডেইলি কজ লিস্ট — ঢাকা আদালত",
          figCaptionRight: "লাইভ ডায়রি",
          steps: [
            {
              num: "01",
              text: "স্বত্ব মামলা ১১৮/২০২৬ — ৩য় যুগ্ম জেলা জজ, এজলাস ৪০২ — চূড়ান্ত শুনানি (২৪ নভেম্বর)।",
            },
            {
              num: "02",
              text: "অর্থ ঋণ মামলা ২১৪/২০২৬ — অর্থ ঋণ আদালত নং ৩ — লিখিত জবাব দাখিল।",
            },
            {
              num: "03",
              text: "সি.আর. মামলা ৮৯২/২০২৬ (১৩৮ ধারা) — সিএমএম কোর্ট, ঢাকা — সমন ফেরত যাচাই।",
            },
          ],
          citations: ["কোর্ট ডেট ট্র্যাকার", "রিমাইন্ডার চালু"],
        },
        {
          id: "collaboration",
          tabLabel: "অ্যাডভোকেট–মুহুরি কাজ",
          h3: "একটি চেম্বার, প্রতিটি মামলায় সবার অভিন্ন ধারণা",
          body: "জাবেদা নকল সংগ্রহ, কোর্ট ফি হিসাব বা দলিল যাচাইয়ের কাজ সরাসরি মামলার পাতায় অ্যাসাইন করুন — অপরিবর্তনীয় টাইমলাইনসহ।",
          bullets: [
            "মামলা ও নির্দিষ্ট LDMS দলিলের সাথে যুক্ত টাস্ক",
            "অ্যাডমিন, অ্যাডভোকেট, মুহুরি ও মক্কেলের ভূমিকাভিত্তিক অনুমতি",
            "প্রতিটি আপলোড, তারিখ পরিবর্তন ও অনুমোদনের কালানুক্রমিক অডিট ফিড",
          ],
          figCaptionLeft: "স্বত্ব মামলা ১১৮/২০২৬ — চলমান সমন্বয়",
          figCaptionRight: "শেয়ারড টাস্ক",
          steps: [
            {
              num: "01",
              text: "মুহুরি কামাল Order_Sheet_14_Oct.pdf আপলোড করে পরবর্তী তারিখ দিয়েছেন: ২৪ নভেম্বর ২০২৬।",
            },
            {
              num: "02",
              text: "অ্যাডভোকেট ফারহানা কাজ দিয়েছেন: “এসি (ল্যান্ড) থেকে নামজারি পর্চার জাবেদা নকল সংগ্রহ”।",
            },
            {
              num: "03",
              text: "টাইমলাইনে অনুমোদন রেকর্ড হয়েছে এবং শুনানির ৪৮ ঘণ্টা আগের প্রস্তুতি অ্যালার্ট সেট হয়েছে।",
            },
          ],
          citations: ["দায়িত্ব: মুহুরি", "অপরিবর্তনীয় অডিট লগ"],
        },
        {
          id: "search",
          tabLabel: "দ্বিভাষিক স্মার্ট সার্চ",
          h3: "বাংলা, ইংরেজি বা বাংলিশে খুঁজুন স্ক্যান করা প্রতিটি পৃষ্ঠার ভেতরে",
          body: "হাইব্রিড PostgreSQL ট্রাইগ্রাম ও pgvector সার্চ মুহূর্তেই সঠিক দলিল, আদেশনামা বা নোট খুঁজে আনে — শুধু আপনার চেম্বারের সীমানায়।",
          bullets: [
            "সহজ বাংলা বা ইংরেজিতে প্রশ্ন করে দলিল ও নোট অনুসন্ধান",
            "বাংলা বানানের ভিন্নতা ও আইনের ধারা চেনার সক্ষমতা",
            "PostgreSQL RLS দ্বারা অন্য চেম্বারের তথ্য থেকে শতভাগ বিচ্ছিন্ন",
          ],
          figCaptionLeft: "“ধানমন্ডি মৌজার দাগ ৬১৪ সংক্রান্ত দলিল ও আদেশ”",
          figCaptionRight: "হাইব্রিড সার্চ",
          steps: [
            {
              num: "01",
              text: "Saf_Kabala_Deed_4412.pdf (পৃষ্ঠা ৩) — “আর.এস. খতিয়ান নং ৪১৮ ... দাগ নং ৬১৪, ৮.৫০ অযুতাংশ”।",
            },
            {
              num: "02",
              text: "Order_Sheet_14_Oct.pdf (পৃষ্ঠা ২) — তফসিল ‘ক’ দাগ ৬১৪-এর উপর স্থিতাবস্থার আদেশ।",
            },
          ],
          citations: ["pgvector + pg_trgm", "RLS সুরক্ষিত"],
        },
      ] as CapabilityTab[],
    },
    howItWorks: {
      eyebrow: "কীভাবে কাজ করে",
      h2: "নিবন্ধন, যাচাই, সমন্বয়",
      steps: [
        {
          num: "০১",
          title: "মক্কেল ও মামলার পাতা খুলুন",
          body: "মক্কেলের তথ্য, প্রতিপক্ষ, আদালত ও মামলা নম্বর একবার যুক্ত করুন এবং দায়িত্বপ্রাপ্ত অ্যাডভোকেট ও মুহুরি নির্ধারণ করুন।",
        },
        {
          num: "০২",
          title: "LDMS ভল্টে দলিল আপলোড করুন",
          body: "নির্দিষ্ট ক্যাটাগরিতে PDF বা ছবি রাখুন। BLDI বাংলা ও ইংরেজি ওসিআর করে তারিখ ও গুরুত্বপূর্ণ তথ্য যাচাইয়ের জন্য তুলে ধরবে।",
        },
        {
          num: "০৩",
          title: "শুনানি ও ফলো-আপ নির্বিঘ্নে চালান",
          body: "মোবাইলে ডেইলি কজ লিস্ট দেখুন, কয়েক সেকেন্ডে পরবর্তী তারিখ লিখুন এবং কোর্টে দাখিলের আগে প্রতিটি খসড়া যাচাইকৃত রাখুন।",
        },
      ],
    },
    caseIntel: {
      eyebrow: "পূর্ণাঙ্গ ওয়ার্কফ্লো",
      h2: "মক্কেল নিবন্ধন থেকে শুনানি পর্যন্ত সংযুক্ত অপারেশন",
      subcopy:
        "Nothighor-এর প্রতিটি ধাপ পরের ধাপকে সমৃদ্ধ করে — মক্কেল প্রোফাইল, দলিলের সংস্করণ, বাংলা ওসিআর এবং কোর্টের তারিখ একই সূত্রে গাঁথা।",
      steps: [
        {
          num: "০১",
          title: "মক্কেল যুক্ত করুন",
          body: "মক্কেলের যোগাযোগ, এনআইডি/প্রতিষ্ঠানের তথ্য ও সংশ্লিষ্ট মামলা সংরক্ষণ করুন।",
        },
        {
          num: "০২",
          title: "মামলা নিবন্ধন করুন",
          body: "মামলা নম্বর, আদালত, পক্ষসমূহ, পর্যায় এবং অ্যাডভোকেট ও মুহুরি যুক্ত করুন।",
        },
        {
          num: "০৩",
          title: "দলিল আপলোড করুন",
          body: "আরজি, দলিল, খতিয়ান ও আদেশনামা সংস্করণ নিয়ন্ত্রণসহ প্রাইভেট ভল্টে রাখুন।",
        },
        {
          num: "০৪",
          title: "BLDI দিয়ে বিশ্লেষণ",
          body: "বাংলা ও ইংরেজি পৃষ্ঠা ওসিআর করুন, তথ্য বের করুন ও অসামঞ্জস্য ধরুন।",
        },
        {
          num: "০৫",
          title: "যাচাই ও তারিখ ট্র্যাকিং",
          body: "অ্যাডভোকেট তথ্য অনুমোদন করেন, তারিখ সিঙ্ক হয় এবং পরের শুনানির কাজ বণ্টন হয়।",
        },
      ],
      returnsLabel: "প্রতিটি মামলার ওয়ার্কস্পেসে যা সংযুক্ত থাকে",
      chips: [
        "ডেইলি কজ লিস্ট",
        "সংস্করণযুক্ত LDMS ফাইল",
        "বাংলা ওসিআর পৃষ্ঠা",
        "পৃষ্ঠা-উদ্ধৃত তথ্য",
        "দলিল–নামজারি অসামঞ্জস্য",
        "অ্যাডভোকেট অনুমোদন",
        "মুহুরির প্রস্তুতি কাজ",
        "অপরিবর্তনীয় অডিট লগ",
      ],
      cta: "লাইভ ওয়ার্কস্পেসে যান",
      ctaHref: "/login",
    },
    workspace: {
      eyebrow: "নথিঘর-এর ভেতরে",
      h2: "মক-আপ নয়, লাইভ চেম্বার ওয়ার্কস্পেস",
      subcopy:
        "অ্যাডভোকেট ও মুহুরিদের প্রতিদিনের মডিউলগুলো ঘুরে দেখুন — নিচের যেকোনো দলিল বা উদ্ধৃতি চিপে ক্লিক করে মূল পৃষ্ঠার প্রমাণ দেখুন।",
      openCta: "লাইভ অ্যাপে সাইন ইন",
      openHref: "/login",
      views: [
        {
          id: "dashboard",
          pill: "চেম্বার ড্যাশবোর্ড",
          title: "চেম্বার ড্যাশবোর্ড",
          caption: "আজকের শুনানি, সক্রিয় মামলা, অনুমোদনের অপেক্ষায় থাকা দলিল ও মুহুরির কাজ এক নজরে।",
        },
        {
          id: "case",
          pill: "মামলার ওয়ার্কস্পেস",
          title: "মামলার ওয়ার্কস্পেস",
          caption: "আদালত, পক্ষসমূহ, দায়িত্বপ্রাপ্ত অ্যাডভোকেট ও মুহুরি, শুনানির তারিখ এবং সংযুক্ত দলিল।",
        },
        {
          id: "documents",
          pill: "LDMS দলিল ভল্ট",
          title: "LDMS দলিল ভল্ট",
          caption: "ওসিআর ও অ্যাডভোকেট যাচাই ব্যাজসহ দলিল তালিকা — যেকোনো সারিতে ক্লিক করে পৃষ্ঠা দেখুন।",
        },
        {
          id: "analysis",
          pill: "BLDI মামলা ব্রিফ",
          title: "BLDI মামলা ব্রিফ",
          caption: "রেজিস্ট্রিকৃত দলিল ও নামজারির পরস্পরবিরোধিতা চিহ্নিত করে পৃষ্ঠা-উদ্ধৃত সারসংক্ষেপ।",
        },
        {
          id: "sources",
          pill: "পৃষ্ঠা-উদ্ধৃত যাচাই",
          title: "পৃষ্ঠা-উদ্ধৃত যাচাই",
          caption: "পরস্পরবিরোধী দাবি মূল দলিলের হাইলাইট করা পৃষ্ঠার পাশে রেখে সরাসরি যাচাই করুন।",
        },
      ],
    },
    firms: {
      eyebrow: "ল চেম্বারের জন্য",
      h2: "বাংলাদেশের চেম্বার আসলে যেভাবে চলে, ঠিক সেভাবেই নির্মিত",
      subcopy:
        "সিনিয়র নির্দেশনা নেন, অ্যাসোসিয়েট খসড়া করেন, মুহুরি দাখিল ও তারিখ তদারকি করেন, আর প্রয়োজনে অন্য সহকর্মী হঠাৎ শুনানি কাভার করেন। Nothighor সবাইকে একই রেকর্ডে সংযুক্ত রাখে।",
      cta: "চেম্বার সমাধান দেখুন",
      ctaHref: "/for-chambers",
      cards: [
        {
          icon: "users",
          title: "চেম্বারের বাস্তব ভূমিকা অনুযায়ী অ্যাক্সেস",
          body: "চেম্বার অ্যাডমিন, অ্যাডভোকেট, মুহুরি ও অনুমোদিত মক্কেলের জন্য আলাদা RBAC অনুমতি।",
        },
        {
          icon: "shieldCheck",
          title: "কঠোর মাল্টি-টেন্যান্ট RLS সুরক্ষা",
          body: "PostgreSQL Row-Level Security নিশ্চিত করে যে এক চেম্বারের তথ্য অন্য চেম্বার কখনোই দেখতে বা ডাউনলোড করতে পারবে না।",
        },
        {
          icon: "bookMarked",
          title: "সংস্করণযুক্ত LDMS ও অনুমোদন গেট",
          body: "মুহুরি স্ক্যান ও খসড়া আপলোড করেন; মূল ফাইল অক্ষুণ্ণ রেখে অ্যাডভোকেট VERIFIED বা NEEDS_CORRECTION চিহ্নিত করেন।",
        },
        {
          icon: "arrowLeftRight",
          title: "হোয়াটসঅ্যাপ ছাড়াই শুনানি-পরবর্তী হ্যান্ডওভার",
          body: "পরবর্তী তারিখ, আদেশের নোট এবং জাবেদা নকলের কাজ আদালত থেকেই তাৎক্ষণিক ডায়েরিতে যুক্ত হয়।",
        },
        {
          icon: "scrollText",
          title: "অপরিবর্তনীয় অডিট ট্রেইল",
          body: "ডাটাবেস ট্রিগার অডিট লগ মুছে ফেলা বা পরিবর্তন রোধ করে — প্রতিটি আপলোড ও ডাউনলোড স্থায়ীভাবে লিপিবদ্ধ থাকে।",
        },
        {
          icon: "flaskConical",
          title: "দ্বিভাষিক টেমপ্লেট ও পাইলট অনবোর্ডিং",
          body: "আপনার চেম্বারের নিজস্ব নোটিশ ও দরখাস্তের ফরম্যাট যুক্ত করে ৩০ দিনের লাইভ পাইলট দিয়ে শুরু করুন।",
        },
      ],
    },
    practiceAreas: {
      eyebrow: "মামলার ক্ষেত্রসমূহ",
      h2: "বাংলাদেশের আদালতের প্রধান মামলাগুলোর জন্য প্রস্তুত",
      subcopy: "জজ কোর্টের ভূমি ও অর্থ ঋণ মামলা থেকে হাইকোর্ট বিভাগের রিট পিটিশন বান্ডেল পর্যন্ত।",
      tryLabel: "নমুনা চেম্বার ওয়ার্কফ্লো",
      cards: [
        {
          title: "ভূমি, স্বত্ব ও নামজারি",
          body: "ঘোষণামূলক স্বত্ব মামলা, বাঁটোয়ারা, অগ্রক্রয় এবং সিএস → এসএ → আরএস → বিএস খতিয়ান ও দলিলের ধারাবাহিকতা যাচাই।",
          chips: ["Specific Relief Act 1877", "SAT Act 1950"],
          prompt: "“এই ৬টি স্ক্যান করা বাংলা দলিল থেকে সব খতিয়ান, দাগ ও দলিল নম্বর বের করে ধারাবাহিকতার ছেদ চিহ্নিত করুন।”",
        },
        {
          title: "ব্যাংকিং ও অর্থ ঋণ",
          body: "ঋণ আদায়ের আরজি, বন্ধকী তফসিল যাচাই, ১২ ধারার নিলাম ও ডিক্রি জারি মামলার তারিখ ও নথি ব্যবস্থাপনা।",
          chips: ["Artha Rin Adalat Ain 2003", "Registration Act 1908"],
          prompt: "“ঋণচুক্তির বন্ধকী তফসিলের সাথে রেজিস্ট্রিকৃত মর্টগেজ দলিলের দাগ ও খতিয়ান মিলিয়ে দেখুন।”",
        },
        {
          title: "চেক ডিজঅনার (১৩৮ ধারা)",
          body: "ব্যাংক রিটার্ন মেমো, ৩০ দিনের বিধিবদ্ধ নোটিশ, ৩০ দিনের পরিশোধ সময় ও ১ মাসের সি.আর. মামলা দায়ের ট্র্যাকিং।",
          chips: ["NI Act 1881, s.138", "NI Act 1881, s.141(b)"],
          prompt: "“আপলোড করা ডিজঅনার মেমো থেকে ১৩৮ ধারার আইনি নোটিশের খসড়া ও তামাদির তারিখ হিসাব করুন।”",
        },
        {
          title: "দেওয়ানি ও বাণিজ্যিক চুক্তি",
          body: "নিষেধাজ্ঞার দরখাস্ত, মানি স্যুট, জয়েন্ট ভেঞ্চার এবং চুক্তির ঝুঁকিপূর্ণ ধারা পর্যালোচনা।",
          chips: ["CPC 1908", "Contract Act 1872"],
          prompt: "“এই ৪০ পৃষ্ঠার সরবরাহ চুক্তিতে ক্ষতিপূরণ, স্ট্যাম্প ও এখতিয়ার সংক্রান্ত ঝুঁকি চিহ্নিত করুন।”",
        },
        {
          title: "ফৌজদারি ও জামিন আবেদন",
          body: "এজাহার ও জব্দতালিকা ওসিআর, রিমান্ড ও হাজিরার তারিখ, দায়রা জামিন দরখাস্ত এবং সাক্ষ্য গ্রহণের সূচি।",
          chips: ["CrPC 1898, ss.497–498", "Penal Code 1860"],
          prompt: "“এজাহার ও জব্দতালিকার প্রধান তারিখ ও অসামঞ্জস্যগুলো পৃষ্ঠা নম্বরসহ সংক্ষেপে লিখুন।”",
        },
        {
          title: "শ্রম, পারিবারিক ও রিট মামলা",
          body: "শ্রম আদালতের বিরোধ, পারিবারিক আদালতের দেনমোহর/ভরণপোষণ এবং হাইকোর্টের রিট অ্যানেক্সচার ইনডেক্সিং।",
          chips: ["Bangladesh Labour Act 2006", "Const. art. 102"],
          prompt: "“এই রিট পিটিশনের ১৮টি সংযুক্তি সূচিবদ্ধ করে কালানুক্রমিক তারিখের তালিকা তৈরি করুন।”",
        },
      ],
    },
    bento: {
      eyebrow: "সংখ্যায় আর্কিটেকচার",
      h2: "পূর্ণাঙ্গ আইনি অপারেটিং সিস্টেম হিসেবে নির্মিত",
      indicativeBadge: "লাইভ আর্কিটেকচার",
      indicativeTitle: "Nothighor প্রোডাকশন ডাটাবেস স্কিমায় যাচাইকৃত",
      card1Label: "টেন্যান্সি, মামলা, LDMS, BLDI ও অপরিবর্তনীয় অডিট পরিচালনাকারী RLS-সুরক্ষিত PostgreSQL টেবিল",
      card1Chips: [
        "organizations",
        "cases & hearings",
        "documents (১১টি LDMS টেবিল)",
        "document_extractions",
        "tasks & timeline",
        "audit_logs",
      ],
      card1MoreHref: "/security",
      card2Stat: "বাংলা / EN",
      card2Label: "সম্পূর্ণ দ্বিভাষিক ইন্টারফেস, ওসিআর এবং হাইব্রিড pgvector স্মার্ট সার্চ",
      card3Label: "স্বতন্ত্র LDMS দলিল স্ট্যাটাস (Processing, Review, Lifecycle)",
      card4Label: "প্রাইভেট সাইনড স্টোরেজে প্রতি সংস্করণে সর্বোচ্চ এনক্রিপ্টেড ফাইল সাইজ",
    },
    testimonials: {
      eyebrow: "যাঁদের জন্য তৈরি",
      h2: "মুহুরি, অ্যাডভোকেট, চেম্বার অ্যাডমিন — এবং অনুমোদিত মক্কেল",
      honestyNote:
        "নিচের দৃশ্যপটগুলো প্রতিটি ভূমিকার বাস্তব ওয়ার্কফ্লো বোঝাতে তৈরি উদাহরণমূলক কম্পোজিট — কোনো বানোয়াট গ্রাহক প্রশংসাপত্র নয়।",
      badge: "উদাহরণমূলক",
      badgeTitle: "ভূমিকাভিত্তিক ওয়ার্কফ্লো উদাহরণ",
      items: [
        {
          quote:
            "সকাল ১০টায় ঢাকা জজ কোর্টে গিয়ে ফোনেই আজকের ৬টি এজলাসের তালিকা দেখে নিই, আর শুনানি শেষেই পরবর্তী তারিখ লিখে দিই — সন্ধ্যায় আর খাতায় তুলতে হয় না।",
          name: "কামাল উদ্দিন",
          role: "সিনিয়র মুহুরি, জেলা জজ আদালত, ঢাকা",
        },
        {
          quote:
            "আরজি বা হলফনামায় সই করার আগে LDMS-এ সব সংস্করণ দেখি এবং নিষ্কাশিত খতিয়ান নম্বরে ক্লিক করে সরাসরি বাংলা দলিলের ৩ নম্বর পৃষ্ঠা যাচাই করে নিই।",
          name: "অ্যাডভোকেট ফারহানা আক্তার",
          role: "আইনজীবী, বাংলাদেশ সুপ্রিম কোর্ট",
        },
        {
          quote:
            "আগে কোনো জুনিয়র অসুস্থ হলে শুনানির সকালে ফাইল খুঁজে পাওয়া কঠিন হতো। এখন আদেশনামা, প্রস্তুতি কাজ ও নোট সব মামলার পাতাতেই গোছানো থাকে।",
          name: "ব্যারিস্টার এম. রহমান",
          role: "ম্যানেজিং পার্টনার, বাণিজ্যিক চেম্বার, মতিঝিল",
        },
        {
          quote:
            "৬০ পৃষ্ঠার স্ক্যান করা বাংলা নথিগুচ্ছে একটি ধারা খুঁজতে আগে অর্ধেক বিকেল যেত। হাইব্রিড স্মার্ট সার্চ আমাকে সরাসরি নির্দিষ্ট পৃষ্ঠায় নিয়ে যায়।",
          name: "অ্যাডভোকেট নুসরাত জাহান",
          role: "অ্যাসোসিয়েট অ্যাডভোকেট, জজ কোর্ট, চট্টগ্রাম",
        },
        {
          quote:
            "ভূমিকাভিত্তিক অনুমতির কারণে মুহুরিরা আদেশনামা ও তারিখ আপডেট করতে পারেন, আর গোপনীয় চুক্তির খসড়া শুধু নির্ধারিত আইনজীবীদের কাছেই সীমাবদ্ধ থাকে।",
          name: "তানভীর হাসান",
          role: "চেম্বার অ্যাডমিনিস্ট্রেটর, ঢাকা",
        },
        {
          quote:
            "পরবর্তী তারিখ বা আদেশের নকলের জন্য প্রতি সপ্তাহে ফোন না করে আমার আইনজীবী যে নির্দিষ্ট নথিগুলো শেয়ার করেছেন শুধু সেগুলোই নিরাপদে দেখতে পারি।",
          name: "এস. চৌধুরী",
          role: "অনুমোদিত মক্কেল, সিলেট",
        },
      ],
    },
    pricing: {
      eyebrow: "মূল্য",
      h2: "বাংলাদেশের ল চেম্বারের উপযোগী স্বচ্ছ প্ল্যান",
      subcopy: "টাকায় আসন ও এআই ক্রেডিট প্ল্যান — বিনামূল্যে শুরু করুন অথবা ৩০ দিনের লাইভ চেম্বার পাইলট নিন।",
      monthlyLabel: "মাসিক",
      annualLabel: "বার্ষিক",
      saveBadge: "প্রায় ২০% সাশ্রয়",
      plans: [
        {
          id: "starter",
          name: "স্টার্টার",
          priceAnnual: "বিনামূল্যে",
          priceMonthly: "বিনামূল্যে",
          billingNote: "বিনামূল্যে · প্রাথমিক ব্যবহারের জন্য",
          subtitle: "ডিজিটাল কজ লিস্ট ও LDMS যাচাই করতে আগ্রহী একক আইনজীবী বা মুহুরির জন্য।",
          features: [
            "সর্বোচ্চ ১৫টি সক্রিয় মামলা",
            "২টি আসন (১ অ্যাডভোকেট + ১ মুহুরি)",
            "১ জিবি প্রাইভেট LDMS স্টোরেজ",
            "মাসে ২৫ পৃষ্ঠা বাংলা/ইংরেজি BLDI ওসিআর",
          ],
          cta: "ফ্রি ওয়ার্কস্পেস খুলুন",
          href: "/login",
        },
        {
          id: "advocate",
          name: "প্রফেশনাল",
          priceAnnual: "৳১,৫০০",
          priceMonthly: "৳১,৯০০",
          unit: "/মাস",
          billingNote: "প্রতি আসন, প্রতি মাসে",
          subtitle: "নিয়মিত কার্যতালিকা ও মামলার নথি পরিচালনাকারী একক আইনজীবীর জন্য।",
          features: [
            "সীমাহীন সক্রিয় মামলা ও শুনানির তারিখ",
            "পূর্ণাঙ্গ ১১-টেবিল LDMS সংস্করণ ইতিহাস",
            "মাসে ৩০০ BLDI ওসিআর ও তথ্য নিষ্কাশন",
            "বাংলা ও ইংরেজি হাইব্রিড স্মার্ট সার্চ",
            "DOCX ও PDF টেমপ্লেট খসড়া",
          ],
          cta: "অ্যাকাউন্ট খুলুন",
          href: "/login",
        },
        {
          id: "chambers",
          name: "চেম্বার",
          priceAnnual: "৳৩,৫০০",
          priceMonthly: "৳৪,৫০০",
          unit: "/মাস",
          billingNote: "চেম্বার বান্ডেল (৫টি আসন পর্যন্ত)",
          subtitle: "পার্টনার, অ্যাসোসিয়েট ও মুহুরিদের সমন্বয়ে পরিচালিত ল চেম্বারের জন্য।",
          features: [
            "প্রফেশনাল প্ল্যানের সব সুবিধা",
            "ভূমিকাভিত্তিক অ্যাক্সেস (অ্যাডমিন, অ্যাডভোকেট, মুহুরি, মক্কেল)",
            "অ্যাডভোকেট দলিল যাচাই ও অনুমোদন কিউ",
            "মাসে ১,৫০০ ওসিআর পৃষ্ঠা ও উদ্ধৃতিসহ ব্রিফ",
            "অপরিবর্তনীয় এক্সপোর্টযোগ্য চেম্বার অডিট লগ",
            "বাংলা ও ইংরেজিতে অগ্রাধিকার সহায়তা",
          ],
          cta: "চেম্বার ডেমো বুক করুন",
          href: "/contact",
          highlighted: true,
        },
        {
          id: "enterprise",
          name: "এন্টারপ্রাইজ",
          priceAnnual: "কথা বলি",
          priceMonthly: "কথা বলি",
          billingNote: "বড় চেম্বার / ব্যাংক লিগ্যাল ইউনিট",
          subtitle: "বৃহৎ ল ফার্ম, ব্যাংকের আইন বিভাগ ও লিগ্যাল এইড সংস্থার জন্য।",
          features: [
            "সীমাহীন আসন ও কাস্টম স্টোরেজ কোটা",
            "চেম্বারের নিজস্ব নজির ও টেমপ্লেট সেটআপ",
            "ডেডিকেটেড অনবোর্ডিং ও ডেটা মাইগ্রেশন",
            "কাস্টম ডেটা রিটেনশন ও SLA",
            "বিকাশ / SSLCommerz / ব্যাংক ইনভয়েস বিলিং",
          ],
          cta: "যোগাযোগ করুন",
          href: "/contact",
        },
      ] as PricingPlan[],
      vatFootnote: "উল্লেখিত মূল্যে ভ্যাট অন্তর্ভুক্ত নয়। প্রয়োজনে অতিরিক্ত BLDI ওসিআর ক্রেডিট প্যাক যুক্ত করা যায়।",
    },
    trustControls: {
      eyebrow: "নিরাপত্তা ও গোপনীয়তা",
      h2: "মক্কেলের গোপনীয়তা শুধু স্ক্রিনে নয়, ডাটাবেস স্তরে বলবৎ",
      subcopy:
        "আইনি নথি ও জমির দলিলের জন্য কঠোর মাল্টি-টেন্যান্ট বিচ্ছিন্নতা অপরিহার্য। নিচে ইতিমধ্যে চালু থাকা নিয়ন্ত্রণ ও ভবিষ্যৎ এন্টারপ্রাইজ পরিকল্পনাসমূহ স্পষ্টভাবে আলাদা করা হয়েছে।",
      callout:
        "আমরা কোনো অপ্রাপ্ত সার্টিফিকেশন প্রদর্শন করি না। “বাস্তবায়িত” চিহ্নিত নিয়ন্ত্রণগুলো বর্তমানে আমাদের PostgreSQL ও স্টোরেজে সক্রিয়; “পরিকল্পিত” অংশটি আসন্ন এন্টারপ্রাইজ ফিচার নির্দেশ করে।",
      plannedBadge: "বাস্তবায়িত",
      items: [
        {
          title: "সব ৬৬টি টেবিলে PostgreSQL Row-Level Security (RLS)",
          body: "প্রতিটি মামলা, মক্কেল, শুনানি, দলিল ও এআই টেবিল সরাসরি ডাটাবেস স্তরে চেম্বার সদস্যপদ যাচাই করে।",
          status: "বাস্তবায়িত",
        },
        {
          title: "প্রাইভেট UUID অবজেক্ট স্টোরেজ ও মেয়াদযুক্ত সাইনড লিংক",
          body: "ফাইল কখনোই পাবলিক বাকেটে থাকে না — স্বল্পমেয়াদি সাইনড URL ছাড়া কোনো ফাইল ডাউনলোড করা যায় না।",
          status: "বাস্তবায়িত",
        },
        {
          title: "অপরিবর্তনীয় অ্যাপেন্ড-অনলি অডিট লগ",
          body: "ডাটাবেস ট্রিগার audit_logs ও document_audit_logs-এ যেকোনো UPDATE বা DELETE স্থায়ীভাবে প্রতিরোধ করে।",
          status: "বাস্তবায়িত",
        },
        {
          title: "মানুষের যাচাই ছাড়া এআই তথ্য সিঙ্ক নিষিদ্ধ",
          body: "BLDI ওসিআর ও নিষ্কাশিত তথ্য অ্যাডভোকেট বা মুহুরি অনুমোদন না করা পর্যন্ত PENDING অবস্থায় থাকে।",
          status: "বাস্তবায়িত",
        },
        {
          title: "চেম্বারের নথিতে পাবলিক মডেল প্রশিক্ষণ নয়",
          body: "আপলোড করা দলিল, আরজি বা নোট আপনার চেম্বারের নিজস্ব টেন্যান্ট সীমানার বাইরে ব্যবহৃত হয় না।",
          status: "বাস্তবায়িত",
        },
        {
          title: "এন্টারপ্রাইজ SSO ও থার্ড-পার্টি কমপ্লায়েন্স অ্যাটাস্টেশন",
          body: "বড় প্রতিষ্ঠানের জন্য SAML/OIDC ডিরেক্টরি সিঙ্ক ও স্বাধীন নিরাপত্তা অডিট প্রত্যয়ন।",
          status: "পরিকল্পিত",
        },
      ],
    },
    faq: {
      eyebrow: "প্রশ্নোত্তর",
      h2: "অ্যাডভোকেট ও মুহুরিদের সচরাচর জিজ্ঞাসিত প্রশ্ন",
      items: [
        {
          q: "Nothighor কী? এটি কি আইনি পরামর্শ দেয়?",
          a: "Nothighor হলো বাংলাদেশের ল চেম্বার, অ্যাডভোকেট ও মুহুরিদের জন্য নির্মিত মামলা, দলিল (LDMS), কজ লিস্ট ও বাংলা দলিল বিশ্লেষণের অপারেটিং সিস্টেম। এটি কোনো ল ফার্ম নয়, আইনি পরামর্শ দেয় না এবং মামলার ফলাফল পূর্বাভাস করে না। প্রতিটি এআই আউটপুট একজন যোগ্য আইনজীবীর যাচাইসাপেক্ষ।",
        },
        {
          q: "অ্যাডভোকেট এবং মুহুরি কীভাবে একসাথে কাজ করেন?",
          a: "একই চেম্বার ওয়ার্কস্পেসে অ্যাডমিন, অ্যাডভোকেট, মুহুরি ও অনুমোদিত মক্কেলের আলাদা ভূমিকা থাকে। মুহুরি আদালত থেকে স্ক্যান আপলোড ও পরবর্তী তারিখ এন্ট্রি করেন, আর অ্যাডভোকেট নথি পর্যালোচনা করে VERIFIED চিহ্নিত করেন এবং পরবর্তী কাজের নির্দেশনা দেন।",
        },
        {
          q: "এটি কি স্ক্যান করা বাংলা দলিল ও খতিয়ান পড়তে পারে?",
          a: "হ্যাঁ। আমাদের BLDI পাইপলাইন বাংলা, ইংরেজি ও মিশ্র ভাষার PDF বা মোবাইলে তোলা ছবি থেকে পৃষ্ঠাভিত্তিক লেখা, মামলা নম্বর, তারিখ, পক্ষ ও খতিয়ান/দাগ নম্বর কনফিডেন্স স্কোরসহ বের করে আনে।",
        },
        {
          q: "এআই কি কখনো নিজে থেকে আমার মামলার তারিখ বা নম্বর বদলে দেবে?",
          a: "কখনোই না। আমাদের আর্কিটেকচারাল নিয়ম অনুযায়ী সব এআই নিষ্কাশিত তথ্য প্রথমে PENDING অবস্থায় আলাদা টেবিলে থাকে। আপনি অনুমোদন না দেওয়া পর্যন্ত মূল মামলার রেকর্ডে কোনো পরিবর্তন হয় না।",
        },
        {
          q: "আমাদের আপলোড করা দলিল কে দেখতে পাবে?",
          a: "শুধুমাত্র আপনার চেম্বারের অনুমোদিত সদস্যরা তাঁদের নির্ধারিত ভূমিকা অনুযায়ী দেখতে পাবেন। প্রাইভেট স্টোরেজ ও PostgreSQL RLS দ্বারা এক চেম্বারের ফাইল অন্য চেম্বার থেকে সম্পূর্ণ বিচ্ছিন্ন।",
        },
        {
          q: "আদালতে দাঁড়িয়ে মোবাইলে ব্যবহার করা কি মুহুরিদের জন্য সহজ?",
          a: "হ্যাঁ। Nothighor সম্পূর্ণ বাংলা ও ইংরেজি সমর্থিত এবং মোবাইল-বান্ধব। কোর্টে বসে আজকের তারিখ দেখা বা শুনানির পর নতুন তারিখ লিখতে মাত্র কয়েক সেকেন্ড লাগে।",
        },
        {
          q: "আরজি বা দরখাস্ত সংশোধন করলে পুরনো সংস্করণ কি মুছে যায়?",
          a: "না। মূল ফাইল কখনোই মুছে ফেলা বা ওভাররাইট করা হয় না। নতুন সংশোধিত ফাইল আপলোড করলে v2, v3 হিসেবে SHA-256 চেকসামসহ পুরো ইতিহাস সংরক্ষিত থাকে।",
        },
        {
          q: "সাবস্ক্রিপশন নেওয়ার আগে আমাদের চেম্বার কি এটি ব্যবহার করে দেখতে পারে?",
          a: "অবশ্যই। সাইন ইন পাতা থেকে এখনই বিনামূল্যে আপনার চেম্বার ওয়ার্কস্পেস তৈরি করতে পারেন, অথবা একটি চলমান মামলায় ৩০ দিনের পাইলটের জন্য ডেমো বুক করতে পারেন।",
        },
      ],
    },
    finalCta: {
      h2: "আপনার চেম্বারের সব কাজ নিয়ে আসুন একটি বুদ্ধিমান ওয়ার্কস্পেসে",
      subcopy:
        "মামলা, দলিল, অ্যাডভোকেট ও মুহুরিদের এক প্ল্যাটফর্মে যুক্ত করুন — এখনই ফ্রি ওয়ার্কস্পেস খুলুন অথবা ডেমো বুক করুন।",
      primaryCta: "চেম্বার ওয়ার্কস্পেস খুলুন",
      primaryHref: "/login",
      secondaryCta: "চেম্বার ডেমো বুক করুন",
      secondaryHref: "/contact",
      disclaimer:
        "Nothighor আইন পেশাজীবীদের দাপ্তরিক ও দলিল ব্যবস্থাপনা প্ল্যাটফর্ম। এটি আইনি পরামর্শ প্রদান করে না।",
    },
    footer: {
      tagline: "বাংলাদেশের আইনি কাজের প্রতিটি অংশকে সংযুক্তকারী বুদ্ধিমান অপারেটিং সিস্টেম।",
      location: "ঢাকা, বাংলাদেশ",
      email: "hello@nothighor.bd",
      columns: [
        {
          heading: "প্রোডাক্ট",
          links: [
            { label: "প্ল্যাটফর্ম পরিচিতি", href: "/product" },
            { label: "এআই দলিল ইন্টেলিজেন্স", href: "/ai-document-intelligence" },
            { label: "নিরাপত্তা ও RLS", href: "/security" },
            { label: "মূল্য তালিকা", href: "/pricing" },
          ],
        },
        {
          heading: "সমাধান",
          links: [
            { label: "মুহুরিদের জন্য", href: "/for-muhuris" },
            { label: "আইনজীবীদের জন্য", href: "/for-lawyers" },
            { label: "ল চেম্বারের জন্য", href: "/for-chambers" },
            { label: "ওয়ার্কস্পেসে সাইন ইন", href: "/login" },
          ],
        },
        {
          heading: "প্রতিষ্ঠান ও আইনগত",
          links: [
            { label: "আমাদের সম্পর্কে", href: "/about" },
            { label: "ডেমো বুক করুন", href: "/contact" },
            { label: "গোপনীয়তা নীতি", href: "/bn/legal/privacy" },
            { label: "আইনগত দাবিত্যাগ", href: "/bn/legal/disclaimer" },
          ],
        },
      ],
      disclaimer:
        "Nothighor একটি লিগ্যাল অপারেশনস ও ডকুমেন্ট ইন্টেলিজেন্স প্ল্যাটফর্ম, কোনো ল ফার্ম নয়। যেকোনো এআই আউটপুট ব্যবহারের আগে যোগ্য আইনজীবীর যাচাই আবশ্যক।",
      copyrightLeft: "© ২০২৬ Nothighor। সর্বস্বত্ব সংরক্ষিত।",
      copyrightRight: "বাংলাদেশের ল চেম্বারের জন্য ঢাকায় নির্মিত।",
    },
  },
} as const;

export function toBengaliDigits(input: string): string {
  const map: Record<string, string> = {
    "0": "০",
    "1": "১",
    "2": "২",
    "3": "৩",
    "4": "৪",
    "5": "৫",
    "6": "৬",
    "7": "৭",
    "8": "৮",
    "9": "৯",
  };
  return input.replace(/[0-9]/g, (d) => map[d] ?? d);
}

export function getCopy(locale: Locale) {
  return REFERENCE_COPY[locale];
}
