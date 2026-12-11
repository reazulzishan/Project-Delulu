export const SITE_EN = {
  nav: {
    product: "Product",
    solutions: "Solutions",
    aiIntelligence: "AI Intelligence",
    security: "Security",
    pricing: "Pricing",
    forLawyers: "For Lawyers",
    forLawyersDesc: "Case briefs, document approval & hearing prep",
    forMuhuris: "For Muhuris (মুহুরি)",
    forMuhurisDesc: "Daily cause list, filing uploads & next dates",
    forChambers: "For Chambers",
    forChambersDesc: "Multi-user RBAC, audit logs & oversight",
    signIn: "Sign in",
    bookDemo: "Book a Demo",
    openWorkspace: "Open Workspace",
  },
  hero: {
    eyebrow: "BUILT FOR BANGLADESH",
    headline: "Every Case. Every Document. Every Task. One Intelligent Workspace.",
    subheadline:
      "Bring your legal work together. Manage cases, organize documents, collaborate with your chamber and turn Bangla and English legal paperwork into searchable, verifiable intelligence.",
    primaryCta: "Explore Nothighor",
    secondaryCta: "See How It Works",
    tertiaryCta: "Book a Chamber Demo",
    disclaimer:
      "Nothighor is a legal operations & document intelligence platform. It does not provide legal advice; every AI extraction requires human review.",
  },
  problem: {
    eyebrow: "THE REALITY IN CHAMBERS TODAY",
    headline: "Legal work shouldn't be scattered across folders, messages and spreadsheets.",
    subheadline:
      "From physical brown nothi stacks to WhatsApp voice notes after court, operational friction slows down both senior advocates and busy muhuris.",
    items: [
      {
        title: "Fragmented Case Information",
        problem: "Court dates in physical diaries, client contacts on personal phones, and party details buried in paper files.",
        solution: "One structured case record linking client profiles, opposing parties, court tier, next hearing date, and assigned staff.",
      },
      {
        title: "Time-Consuming Document Search",
        problem: "Flipping through hundreds of photocopied order sheets, khatian records, and deeds before a morning hearing.",
        solution: "Private LDMS vault organized by Bangladesh legal categories with Bangla + English OCR and page-cited search.",
      },
      {
        title: "Disconnected Lawyer–Muhuri Communication",
        problem: "Verbal filing instructions, missed next-date updates, and unclear document approval status between court and chamber.",
        solution: "Shared task workspace with explicit Advocate verification statuses, comments, and an immutable case timeline.",
      },
      {
        title: "Repetitive Administrative Work",
        problem: "Re-typing the same case numbers, party names, and court headers for every time petition or legal notice.",
        solution: "Bilingual templates auto-filled from case records, gated by explicit Lawyer approval before document export.",
      },
    ],
  },
  solutions: {
    eyebrow: "BUILT FOR EVERY ROLE IN THE CHAMBER",
    headline: "Tailored workflows for Advocates, Muhuris and Managing Partners.",
    cards: [
      {
        role: "Lawyers & Advocates",
        headline: "Focus on legal work, not fragmented administration.",
        description: "Review organized case files, verify uploaded documents with one click, inspect source-cited Bangla summaries, and guide your chamber team.",
        bullets: [
          "Advocate approval queue for uploaded petitions & orders",
          "Source-linked Bangla & English document summaries",
          "Complete chronological case timeline & matter history",
        ],
        href: "/for-lawyers",
        cta: "Explore For Lawyers",
      },
      {
        role: "Muhuris (মুহুরি)",
        headline: "Organize daily casework with less manual effort.",
        description: "Check today's cause list on mobile, record post-hearing next dates in one step, upload court scans cleanly, and coordinate seamlessly with your Advocate.",
        bullets: [
          "Mobile-friendly Today / Tomorrow / Overdue Cause List",
          "One-step post-hearing outcome & next court date entry",
          "Simple document upload by category (Order, Khatian, Plaint)",
        ],
        href: "/for-muhuris",
        cta: "Explore For Muhuris",
      },
      {
        role: "Law Chambers",
        headline: "Connect your people, documents and operations.",
        description: "Run your entire chamber inside an isolated multi-tenant workspace with strict role boundaries, document permissions, and transparent usage governance.",
        bullets: [
          "Organization-level isolation & role-based access (Admin, Lawyer, Muhuri, Client)",
          "Immutable audit trails for every view, download & approval",
          "Configurable categories, team invitations & usage quotas",
        ],
        href: "/for-chambers",
        cta: "Explore For Chambers",
      },
    ],
  },
  security: {
    eyebrow: "SECURITY & DATA GOVERNANCE",
    headline: "Legal information deserves more than ordinary software security.",
    subheadline:
      "We clearly distinguish currently implemented platform controls from planned enterprise enhancements—without claiming unobtained certifications.",
    controls: [
      { title: "Private Multi-Tenant Workspaces", status: "Implemented", desc: "PostgreSQL Row-Level Security (RLS) isolates every chamber's cases, clients, and documents." },
      { title: "Role-Based Access Control", status: "Implemented", desc: "Strict separation between Admin, Lawyer, Muhuri, and Client Portal permissions." },
      { title: "Private Storage & Signed Links", status: "Implemented", desc: "Files live in private object storage under UUID keys and are served only via short-lived signed URLs." },
      { title: "Immutable Document Versioning", status: "Implemented", desc: "Original uploads are preserved immutably; revisions create SHA-256 verified versions (v1, v2, v3)." },
      { title: "Comprehensive Audit Trail", status: "Implemented", desc: "Case events and document views, downloads, edits, shares, and approvals are logged chronologically." },
      { title: "Human-in-the-Loop AI Verification", status: "Implemented", desc: "AI-extracted dates, case numbers, and drafts are never auto-applied without explicit user approval." },
      { title: "Case-Level Permission Overrides", status: "Implemented", desc: "Restricted documents and explicit expiring Client shares enforce granular document boundaries." },
      { title: "Automated Retention & Archive Policies", status: "Roadmap", desc: "Scheduled legal retention rules and automated cold-storage archival workflows for large chambers." },
    ],
  },
  faq: {
    eyebrow: "FREQUENTLY ASKED QUESTIONS",
    headline: "Clear answers for Bangladeshi legal teams.",
    items: [
      { q: "What is Nothighor?", a: "Nothighor is a web-first, mobile-ready LegalTech operating system designed for Bangladesh law chambers. It unifies client records, case management, court date tracking, an 11-table Legal Document Management System (LDMS), Lawyer–Muhuri tasks, and Bangla/English AI document intelligence." },
      { q: "Who can use Nothighor?", a: "Individual advocates, senior muhuris (legal clerks), multi-advocate law chambers, chamber administrators, and authorized clients (strictly limited to explicitly shared documents)." },
      { q: "Can lawyers and মুহুরি (muhuris) work together in real time?", a: "Yes. Muhuris can register cases, manage the daily cause list, upload court orders, and track tasks, while Advocates receive notifications to review, verify, or request corrections—all recorded on a shared Case Activity Timeline." },
      { q: "Does Nothighor support Bangla?", a: "Yes. The interface switches seamlessly between English and বাংলা using Noto Sans Bengali typography, and the document intelligence layer handles Bangla Unicode, English, mixed-language filings, and legacy Bijoy ANSI text normalization." },
      { q: "Can it read scanned legal documents?", a: "The deployed pipeline extracts text from PDFs and processes scanned uploads through OCR, storing page-level confidence scores and allowing human-in-the-loop text correction when scans are degraded." },
      { q: "How does AI verification work?", a: "Every extracted field (case number, court name, parties, dates, khatian number) displays its source page and confidence score in a Pending Review state. Nothing overwrites a verified case record or legal deadline until a Muhuri or Advocate explicitly approves it." },
      { q: "Who can access uploaded documents?", a: "Documents are isolated to your chamber via PostgreSQL Row-Level Security and stored in a private bucket. Restricted Lawyer documents are blocked from unauthorized deletion or approval, and Clients can only view documents explicitly shared with them." },
      { q: "Can I manage multiple cases and court dates?", a: "Yes. You can track unlimited cases (on Professional and Chamber tiers), filter your Cause List by Today, Tomorrow, This Week, or Overdue, and record post-hearing outcomes with next dates in a single step." },
      { q: "Does it work on mobile phones at court?", a: "Yes. The web workspace is designed mobile-first for 4G court corridors so Muhuris and Advocates can check daily cause lists, update next dates, and preview documents from their phones. Native Android/iOS apps are on the roadmap." },
      { q: "Can I try Nothighor before subscribing?", a: "Yes. You can create a Starter chamber account right away or book a guided Chamber Demo with our team." },
      { q: "Does Nothighor provide legal advice?", a: "No. Nothighor is strictly a legal practice management and document intelligence tool. AI summaries, search results, and template drafts assist administration only and must always be verified by a licensed Advocate." },
    ],
  },
  cta: {
    headline: "Bring your legal work into one intelligent workspace.",
    subheadline: "Start with your chamber. Build a more connected, verifiable way to manage every case and document.",
    primary: "Get Started",
    secondary: "Book a Demo",
  },
  footer: {
    tagline: "An intelligent operating system connecting every part of legal work in Bangladesh.",
    disclaimer: "Disclaimer: Nothighor does not provide legal advice, legal representation, or case outcome predictions.",
    copyright: "© 2026 Nothighor. Built for the Bangladesh Legal Ecosystem.",
  },
};
