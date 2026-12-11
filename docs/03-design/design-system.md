# Nothighor — Stage 1: Research, Brand Strategy, Design System & Architecture Specification

**Product:** Nothighor — *The Intelligent Operating System for Legal Work in Bangladesh*  
**Stack:** Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS · Framer Motion · Lucide React · React Hook Form + Zod · Supabase Backend Integration

---

## 1. Reference Analysis (`attorneyai.taforatechnology.com/en`)

### Observed Category Patterns & Strengths (Design Research Inputs)
1. **Bangladesh Legal Context First:** Grounding LegalTech in local court workflows (District Judge Courts, CMM, High Court Division, Bangla/English statutory & land paperwork) immediately separates credible legal tools from generic US/UK SaaS.
2. **Product-Led Hero Composition:** Leading with a live-feeling application preview instead of abstract stock imagery communicates utility in under 5 seconds.
3. **Source-Linked AI Verification:** Legal professionals distrust black-box AI; highlighting page citations, confidence levels, and human sign-off builds institutional credibility.
4. **Chamber-Oriented Storytelling:** Addressing multi-user coordination, privacy boundaries, and transparent pricing tiers converts solo advocates and multi-advocate chambers alike.

### Nothighor Original Differentiation Strategy
- **Operating System, Not a Chatbot:** Nothighor centers on the complete legal lifecycle — **Clients → Cases → 11-table LDMS Vault → Court Date Tracker → Lawyer–Muhuri Tasks → Activity Timeline → Bangla Legal Document Intelligence (BLDI)**.
- **Dedicated মুহুরি (Muhuri) First-Class Experience:** Unlike lawyer-only tools, Nothighor treats the Muhuri's daily court diary, physical-to-digital filing, and advocate coordination as a flagship pillar (including its own `/for-muhuris` page written in practical, accessible Bangla & English).
- **Editorial Warm-Ivory Aesthetic:** Instead of dark-purple generic AI gradients, Nothighor adopts a high-authority editorial palette (**Deep Midnight Navy `#101C2C`**, **Warm Ivory `#F8F7F3`**, **Refined Emerald `#0D8B72`**, **Muted Gold `#C5A46D`**) inspired by modern international enterprise software and legal publishing precision.
- **Honest Capability Labeling:** Every interactive website preview is explicitly labeled as **Interactive Sample Preview**, while live Supabase-backed functionality (Auth, PostgreSQL RLS, Private Storage, Edge Functions) is clearly distinguished from prototype/roadmap items. Zero fabricated testimonials, fake client logos, or unverified security certifications.

---

## 2. Nothighor Brand & Design Strategy

- **Headline:** *"Every Case. Every Document. Every Task. One Intelligent Workspace."*
- **Supporting Copy:** *"Manage cases, organize legal documents, coordinate your chamber and unlock intelligent insights from Bangla and English legal documents—all in one connected platform."*
- **Brand Pillars:**
  1. Legal Document Intelligence (Bangla + English + Bijoy OCR with human verification)
  2. Unified Case Management
  3. Lawyer–Muhuri Collaboration
  4. Smart Legal Workflows
  5. Secure Chamber Operations (Multi-tenant RLS & Private Signed Storage)
- **Bilingual Integrity:** Seamless `EN / বাংলা` switcher preserving current route; `Noto Sans Bengali` configured for crisp rendering of Bengali conjuncts (`যুক্তাক্ষর`) and punctuation (`।`).

---

## 3. Sitemap & Route Architecture

```mermaid
flowchart TD
    home["/ (Home — 16-Section Product-Led Experience)"]
    home --> prod["/product (10-Module Architecture)"]
    home --> ai["/ai-document-intelligence (BLDI Deep Dive + Interactive Demo)"]
    home --> sol["Solutions"]
    sol --> law["/for-lawyers"]
    sol --> muh["/for-muhuris"]
    sol --> chm["/for-chambers"]
    home --> prc["/pricing (Configurable Plans + Monthly/Yearly + AI Credits)"]
    home --> sec["/security (Implemented vs Intended Controls)"]
    home --> abt["/about (Bangladesh LegalTech Mission)"]
    home --> cnt["/contact (Validated Inquiry & Chamber Demo Form)"]
    home --> app["/login -> /dashboard (Live Supabase Authenticated Workspace)"]
```

*(Note: The existing authenticated Supabase dashboard moves cleanly from `/` to `/dashboard` while keeping `/cases`, `/clients`, `/cause-list`, `/documents`, `/ai-search`, `/settings`, and `/login` 100% live and untouched.)*

---

## 4. Homepage Wireframe (16 Sections)

| # | Section | Layout & Interactive Behavior |
| :- | :--- | :--- |
| 1 | **Sticky Navigation** | Left: Nothighor emblem + wordmark. Center: Product, Solutions (dropdown: Lawyers / Muhuris / Chambers), AI Intelligence, Security, Pricing. Right: `EN / বাংলা` toggle, Sign in (`/login`), Book a Demo (`/contact`). Smooth ivory-to-white backdrop & border transition on scroll + accessible mobile drawer. |
| 2 | **Hero** | 2-column asymmetric split (`5/7`). Left: `BUILT FOR BANGLADESH` eyebrow, editorial H1, supporting copy, CTAs (`Explore Nothighor`, `See How It Works`, `Book a Chamber Demo`), concise legal-tech disclaimer. Right: Layered high-fidelity **Nothighor Live-Style Application Dashboard** with staggered entrance and a restrained animated sequence (upload → OCR → extracted metadata → Verified badge → timeline update). |
| 3 | **Interactive Product Showcase** | Full-width framed interactive switcher with 5 real-component tabs: *Overview*, *Case Management*, *Document Intelligence*, *Collaboration*, *Smart Workflows*. Selecting any tab transitions both copy and interactive preview cleanly. |
| 4 | **The Problem** | *"Legal work shouldn't be scattered across folders, messages and spreadsheets."* 4 structured Problem → Nothighor Solution comparison cards (Fragmented Info, Document Search, Disconnected Lawyer–Muhuri Comms, Repetitive Admin). |
| 5 | **Unified Legal Workspace** | Interactive connected ecosystem hub with central Nothighor core linked to 8 hoverable/clickable modules (Clients, Cases, Documents, Tasks, Court Dates, Team, Reports, AI Intelligence) revealing contextual explanations. |
| 6 | **Bangla Legal Document Intelligence (Flagship)** | *"Your legal documents, understood beyond the scanned page."* Split-screen interactive demo: Left = scanned Bangla/English legal document preview with highlighted region; Right = extracted fields (`Document Type`, `Case No.`, `Court`, `Parties`, `Next Date`, `Khatian`) showing **Source Page**, **Confidence Score**, and interactive **Approve / Needs Review** toggle (never auto-verified). |
| 7 | **Lawyer–Muhuri Collaboration** | *"One chamber. One shared understanding of every case."* Interactive 7-step playable collaboration sequence showing Muhuri upload → Task assignment → Advocate review → Feedback → Completion → Live Activity Timeline update. |
| 8 | **Smart Case Management** | Interactive realistic case dossier preview (search/filterable fictional sample case `TS-412/2025`, court, parties, team, status, next date, documents, tasks, activity history — clearly badged as Sample Data). |
| 9 | **How It Works** | 5-step interactive progression (`01 Create a client` → `02 Open a case` → `03 Upload legal documents` → `04 Review and process information` → `05 Collaborate and manage the case`). |
| 10 | **Product Workspace Preview** | 5-tab high-fidelity workspace viewer (*Dashboard*, *Case Workspace*, *Document Library*, *AI Intelligence*, *Team Collaboration*) explicitly labeling **Interactive Sample Preview** vs **Live Workspace**. |
| 11 | **User-Specific Solutions** | 3 editorial cards: **Lawyers**, **Muhuris (মুহুরি)**, and **Chambers** with tailored visuals, bullet workflows, and links to `/for-lawyers`, `/for-muhuris`, `/for-chambers`. |
| 12 | **Security & Trust** | *"Legal information deserves more than ordinary software security."* 8 structured control pillars (Private Workspaces, RBAC, Case Boundaries, Versioning, Audit Trail, Signed URLs, Human Verification, Retention) clearly distinguishing implemented Supabase RLS/Storage controls from roadmap items. |
| 13 | **Pricing** | Accessible Monthly / Yearly billing toggle, 4 configurable tiers (*Starter / Free*, *Professional*, *Chamber*, *Enterprise*) from `src/content/pricing.ts` showing user limits, storage, case capacity, transparent AI credits, and support. |
| 14 | **FAQ** | Accessible animated accordion answering 11 core questions (Bangla support, scanned OCR, Muhuri collaboration, data access, mobile, trial, non-legal-advice policy). |
| 15 | **Final CTA** | High-contrast Deep Midnight Navy editorial band with *"Bring your legal work into one intelligent workspace."* + `Get Started` & `Book a Demo`. |
| 16 | **Footer** | 5-column structured navigation (Product, Solutions, Resources, Company, Legal) + `EN / বাংলা` language switcher + non-legal-advice notice. |

---

## 5. Design System & Tokens

| Token Group | Values |
| :--- | :--- |
| **Brand Palette** | Primary Navy `#101C2C` · Secondary Slate `#526174` · Background Warm Ivory `#F8F7F3` · Surface White `#FFFFFF` · Accent Emerald `#0D8B72` · Secondary Accent Muted Gold `#C5A46D` · Soft Neutral Border `#E4E2DA` |
| **Typography** | English: `Inter` · Bangla: `Noto Sans Bengali` · Editorial Display H1 (`clamp(2.25rem, 4.5vw, 3.75rem)`, `-0.025em` tracking, `1.08` line-height) · Body (`1rem`, `1.65` line-height for clean Bengali conjuncts) |
| **Spacing & Layout** | Container max `1280px` (`max-w-7xl`), section rhythm `py-20 lg:py-28`, generous negative space on `#F8F7F3` canvas |
| **Radii & Elevation** | Cards `rounded-2xl` (`16px`), Buttons/Inputs `rounded-xl` (`12px`), Subtle editorial shadow `0 1px 2px rgba(16,28,44,0.04), 0 8px 24px -12px rgba(16,28,44,0.08)` |
| **Accessibility** | WCAG 2.2 AA contrast (`#101C2C` on `#F8F7F3` = 16.2:1; `#0D8B72` white text = 4.6:1), visible focus rings, ARIA tabs/accordions/dialogs, `prefers-reduced-motion` support |

---

## 6. Motion Specification (Framer Motion)

- **Easing Curve:** `EASE_EDITORIAL = [0.22, 1, 0.36, 1]` (restrained, authoritative ease-out).
- **Duration Scale:** Micro `0.15s` · Buttons `0.18s` · Card hover `0.22s` · Section reveal `0.55s` · Product sequences `0.75s`.
- **15 Required Motion Patterns:** Sticky nav backdrop transition, Hero staggered entrance, Dashboard card depth reveal, Document upload progress bar, OCR text line-by-line recognition reveal, Extracted-field source highlight, Confidence meter fill, Case timeline progression, Collaboration step updates, Product showcase tab crossfade (`AnimatePresence`), Feature card subtle lift, Pricing monthly/yearly pill (`layoutId`), FAQ accordion height/opacity transition, CTA micro-hover, Footer soft reveal.
- **Reduced Motion:** Global `<MotionConfig reducedMotion="user">` disables positional transforms and falls back to instant/opacity transitions when `prefers-reduced-motion: reduce` is active.

---

## 7. Component Architecture (`apps/web/src/`)

```text
apps/web/src/
├── app/
│   ├── page.tsx                        # Stage 3: 16-Section Homepage
│   ├── dashboard/page.tsx              # Existing Live Supabase Authenticated Dashboard
│   ├── product/page.tsx                # Stage 4: Complete Product Architecture
│   ├── ai-document-intelligence/page.tsx
│   ├── for-lawyers/page.tsx
│   ├── for-muhuris/page.tsx
│   ├── for-chambers/page.tsx
│   ├── pricing/page.tsx
│   ├── security/page.tsx
│   ├── about/page.tsx
│   ├── contact/page.tsx                # React Hook Form + Zod validated Demo/Contact form
│   ├── sitemap.ts & robots.ts          # Stage 7: SEO
│   └── (existing live app routes: login, cases, clients, cause-list, documents, ai-search, settings)
├── animations/
│   ├── transitions.ts                  # Durations & easing curves
│   └── variants.ts                     # Reusable Framer Motion variants
├── components/
│   ├── marketing/
│   │   ├── MarketingLayout.tsx         # Navbar + Footer wrapper
│   │   ├── Navbar.tsx                  # Sticky nav + dropdowns + mobile drawer + EN/বাংলা
│   │   ├── Footer.tsx
│   │   ├── HeroSection.tsx             # 2-part hero + animated realistic dashboard preview
│   │   ├── ProductShowcase.tsx         # 5-tab interactive showcase
│   │   ├── DocumentIntelligenceDemo.tsx# Split-screen Bangla/English OCR + Human Approval demo
│   │   ├── CollaborationDemo.tsx       # Playable 7-step Lawyer-Muhuri workflow demo
│   │   ├── CaseManagementPreview.tsx   # Interactive filterable sample dossier
│   │   ├── EcosystemDiagram.tsx        # 8-module hoverable connected workspace
│   │   ├── PricingSection.tsx          # Monthly/Yearly toggle + configurable plans
│   │   └── FaqSection.tsx              # Animated accessible accordion
│   └── ui/                             # Shared primitives (SectionHeader, Badge, MotionReveal)
├── content/
│   ├── pricing.ts                      # Configurable pricing plans & AI credit limits
│   ├── en/site.ts                      # English structured content
│   └── bn/site.ts                      # Natural Bangladeshi Bangla structured content
```

---

## 8. Development Milestones

- **Stage 1 (Current):** Research, Brand Strategy, Sitemap, Homepage Wireframe, Design System & Motion Spec.
- **Stage 2:** Install `framer-motion`, `react-hook-form`, `zod`, `@hookform/resolvers`; implement Warm Ivory/Midnight Navy design tokens, `animations/` system, bilingual `content/en` + `content/bn`, Navbar, Footer, and move authenticated dashboard to `/dashboard`.
- **Stage 3:** Build the complete 16-section responsive Homepage (`/`) with all interactive product demonstrations (Hero animated dashboard, 5-tab Product Showcase, Ecosystem Diagram, Split-Screen BLDI OCR Demo, 7-step Collaboration Demo, Smart Case Preview, 5-step How It Works, Workspace Preview, Solutions, Security, Pricing, FAQ).
- **Stage 4:** Build all 9 secondary pages (`/product`, `/ai-document-intelligence`, `/for-lawyers`, `/for-muhuris`, `/for-chambers`, `/pricing`, `/security`, `/about`, `/contact` with Zod-validated Supabase-backed inquiry form).
- **Stage 5–6:** Motion choreography, `prefers-reduced-motion`, WCAG 2.2 AA audit, and responsive polish across `360px`–`1440px`.
- **Stage 7:** SEO (`sitemap.ts`, `robots.ts`, Open Graph metadata), TypeScript & Next.js production build verification, and live server launch.
