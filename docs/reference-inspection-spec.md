# Live Reference Inspection Specification — `attorneyai.taforatechnology.com`

> **Source of Truth**: Live Chrome DOM, `@layer` CSS rules, `getComputedStyle`, interactive state captures, and multi-viewport screenshots (`1920px`, `1440px`, `1024px`, `845px`, `640px`, `390px`) of `https://attorneyai.taforatechnology.com/en` and `/bn`.

---

## 1. Exact Design Tokens & Surface Scopes

### 1.1 Fonts Loaded
- **Display (`--font-display`)**: `Plus Jakarta Sans` (`500`, `600`, `700`, `800`), normal style only (`letter-spacing: -0.045em`, `line-height: 1.02` on `.display`; `weight: 600`, `letter-spacing: -0.028em`, `line-height: 1.15` on `.display-sm`).
- **Sans (`--font-sans`)**: `Inter` (`400`, `500`, `600`, `700`), body copy & controls.
- **Mono (`--font-mono`)**: `Fragment Mono` (`400`), `.eyebrow` (`11px`, `uppercase`, `letter-spacing: 0.14em`) and `.cite` (`12px`, `letter-spacing: -0.01em`).
- **Bangla (`--font-hind-siliguri`)**: `Hind Siliguri` (`300`–`700`). Pre-pended to `--font-display` and `--font-sans` when `lang="bn"`, with `line-height: 1.75` on body, `font-weight: 600; line-height: 1.32; letter-spacing: 0` on `.display`, and non-uppercase `12px` `600` `.eyebrow`.
- **Live Deviation Note**: Zero serif or italic fonts exist anywhere in the live DOM/CSS. H1 contrast is achieved via `#11140d` `"Legal intelligence"` + inline `#cdf447` circular logo disc (`0.95em`, shadow `0 8px 22px -6px rgba(120,150,20,0.7)`) + `#5e6553` `"grounded in Bangladeshi law"`.

### 1.2 Color Variables (`:root`, `.tint`, `.panel-dark`, `.fill-*`)
- **Base (`:root`)**:
  - `--color-canvas: #ffffff`
  - `--color-surface: #f6f7f1`
  - `--color-surface-2: #eceee3`
  - `--color-line: #e6e8dd`
  - `--color-line-2: #d3d7c7`
  - `--color-fg: #11140d`
  - `--color-fg-muted: #5e6553`
  - `--color-accent: #4e6b0a`
  - `--color-flag: #9c4a1e`
  - `--color-info: #2f5d8a`
  - `--color-lime: #cdf447`
  - `--color-lime-dim: #bce52f`
- **Tinted Sections (`.tint`)**: `--color-canvas: #f6f7f1; --color-surface: #eceee3; --color-surface-2: #e2e5d7; --color-line: #dde0d2; --color-line-2: #cbd0bc`
- **Dark Panels & Footer (`.panel-dark`)**: `--color-canvas: #101309; --color-surface: #191e11; --color-surface-2: #222819; --color-line: #2b331f; --color-line-2: #3a442c; --color-fg: #f4f5ef; --color-fg-muted: #98a086; --color-accent: #cdf447; --color-flag: #e8834a; --color-info: #8ab6e0`
- **Card Scopes**: `.fill-ink` (`#11140d`), `.fill-lime` (`#cdf447`), `.fill-soft` (`#f2f3ec`)
- **Hero Wash**: `linear-gradient(180deg, #EDF8BC 0%, #F4FBDA 42%, #F7FAEA 100%)`

### 1.3 Geometry, Spacing & Shadows
- **Container**: `max-w-[78rem]` (`1248px`), `px-6 lg:px-10` (`24px` / `40px`).
- **Header**: `sticky top-0 z-50 h-18` (`72px`), transparent border at `scrollY === 0`, transitioning (`duration-300`) to `border-b border-line bg-canvas/85 backdrop-blur-xl` on scroll.
- **Section Rhythm**: `py-20 sm:py-28` (`80px` / `112px`), `border-t border-line`; Final CTA `py-24 sm:py-32`; Marquee `py-7 border-y border-line bg-surface/40`.
- **Radii**: `.r-card` = `1.75rem` (`28px`), `.r-card-lg` = `2.25rem` (`36px`), Hero inset panel = `1.75rem` mobile / `2.5rem` (`40px`) desktop, 01–04 grid & Dark Trust panel = `1.25rem` (`20px`), Workspace frame & Evidence modal = `1rem` (`16px`), Case Intel banner = `1.5rem` (`24px`), citation chips = `0.375rem` (`6px`), buttons/pills = `9999px`.
- **Shadows**: Applied strictly to Hero inline disc, 5 Hero fan cards, Film frame (`.film`) + play button (`.lime-glow`), Workspace window & Chambers pricing card (`.card-raise`), and Document Reader modal. All other cards are flat fill + `1px` hairline.

---

## 2. Section Order & Live Layout Map

1. **Sticky Header (`72px`)**: Two-tone A-scales SVG + `AttorneyAI` (`AI` in `#4e6b0a`); center nav (`Features`, `Use cases`, `For law firms`, `Pricing`, `Resources`, visible `>=1024px`); right `EN | বাং` radiogroup pill, `Log in` outline pill, `Book a demo` lime pill (visible `>=640px`); `size-10` circular hamburger `<1024px` opening `#mobile-nav` sheet (7 `.display text-2xl` links + `Log in` + `EN | বাং` + `Book a demo`).
2. **Section 1 — Hero**: Inset `px-2 pb-2 sm:px-3 sm:pb-3`, pale-lime vertical gradient wash, `.eyebrow-tick` `BUILT FOR BANGLADESH`, 2-line H1 with inline lime logo disc, 1-line subcopy, black + lime pill CTAs, microcopy + `/ Not legal advice`. Bottom 5 fanned cards (`-11deg / -5deg / 0deg / 5deg / 11deg` on `lg:block`, horizontal `snap-x` strip `<1024px`): Bangla s.138 query (lime), `NI Act 1881, s.138(1)(b)` answer (white), `Cl. 22.1 — risk` (white, center highest), `Artha Rin Suit 214/2025` (ink), `Legal notice — draft` (white).
3. **Section 2 — Film (`#film`, `.tint`)**: Centered intro, `max-w-[62rem]` 16:9 dark frame with radial lime backdrop glow, autoplay-muted on scroll into view, `TAP FOR SOUND` pulsing pill, burned-in captions, working scrub slider, play/pause, mute/unmute, tabular timer (`1:36` EN / `2:26` BN), fullscreen toggle, caption note below.
4. **Section 3 & 4 — Film Explained & Dark Trust Panel (`#film-explained`)**: Centered intro, `01–04` 2×2 hairline-divided grid (`What it is`, `Who it is for`, `How it is used`, `What comes back`) with outline chip rows, followed by `.panel-dark` inset split (`Every line names its source.` + quote icon + lime CTA on left; `101`, `1 click`, `0` stats on right) and arrow disclaimer line below.
5. **Section 5 — Corpus Marquee**: `THE CORPUS — REASONING OVER THE INSTRUMENTS THAT ACTUALLY BIND`, infinite `76s` linear leftward marquee of 20 Bangladeshi statutes + olive citations with `6%/94%` edge fade masks and `aria-hidden` duplicate track.
6. **Section 6 — The Gap (`.tint`)**: Centered intro + 2×2 grid of 4 `.r-card` icon cards (`It answers with the wrong jurisdiction`, `It has never seen the procedure`, `It cannot read the file`, `It will not show its work`).
7. **Section 7 — Capabilities (`#capabilities`)**: Centered intro, 5 accessible `role="tablist"` pills (`Research`, `Drafting`, `Document review`, `Matter tracking`, `Bilingual`, active lime) with Left/Right arrow-key navigation, 2-column split panel (left H3 + copy + 3 olive check bullets; right `<figure>` example card with `01`/`02`/`03` points + `.cite` chips).
8. **Section 8 — How It Works**: Centered intro (`Ask, check, draft`) + 3 open numbered columns (`01`..`03` with horizontal `h-px bg-surface-2` rules).
9. **Section 9 — Case Intelligence (`#case-intelligence`, `.tint`)**: Centered intro + 5-step horizontal numbered timeline (`01`..`05` connected by `h-px bg-line-2`) + white `rounded-3xl` callout banner (`WHAT AN ANALYSIS RETURNS`, 8 outline chips, lime `Open the workspace →` CTA).
10. **Section 10 — Workspace (`#product-tour`)**: Centered intro + 5 switcher pills (active `#11140d` ink) + 2-column split (left active view title, caption, lime `Open the workspace ↗` pill; right `attorneyai.app/dashboard` browser frame with collapsible sidebar and 5 distinct interactive views + clickable **Document Reader Modal** showing extracted pages and `<mark class="bg-lime/55">` cited passages).
11. **Section 11 — For Law Firms (`#firms`, `bg-surface/30`)**: Left sticky heading/copy/lime CTA + right 2×3 grid of 6 `.r-card` feature cards.
12. **Section 12 — Practice Areas (`.tint`)**: Centered intro + 3×2 grid of 6 `.r-card` cards with 3D `perspective(900px)` tilt, radial lime cursor spotlight, hover `↗` icon reveal, 2 statute `.cite` chips, and `TRY THIS QUESTION` prompt.
13. **Section 13 — By the Numbers Bento (`#bento`)**: Centered intro + 12-col asymmetric bento (`lg:col-span-7` dark ink `1,100+` with 6 statute chips & `+14 ↗`; `lg:col-span-5` lime `বাংলা / EN`; `lg:col-span-5` soft sage `4 min`; `lg:col-span-7` white `60 sec`; `• INDICATIVE` rust badges + radial cursor spotlight + count-up on view).
14. **Section 14 — Testimonials (`.tint`)**: Centered intro + left-aligned composite honesty statement + 3×2 grid of 6 cards (quote, top-bordered name/role, `• ILLUSTRATIVE` rust badge).
15. **Section 15 — Pricing (`#pricing`)**: Centered intro + left-aligned `Monthly | Annual` radiogroup (`Annual` default with `SAVE ~20%` tag) + 4 cards (`Trial` Free, `Advocate` `৳1,900`/`৳2,400`, highlighted `Chambers` `৳3,900`/`৳4,900` with `ring-2 ring-lime card-raise` & lime CTA, `Enterprise` `Let's talk`) + VAT footnote.
16. **Section 16 — Trust Controls**: Left sticky heading/copy + lock honesty callout box; right 6 hairline-divided rows each tagged `• PLANNED`.
17. **Section 17 — FAQ (`#faq`, `.tint`)**: Left sticky heading (`The ones that actually get asked`); right 8 single-open accordion items (item 1 open by default, `+` rotates `45deg` to `×`, smooth grid-row/height transition).
18. **Section 18 — Final CTA & Dark Footer**: Centered A-scales mark, `Put it on a real matter`, 2 pill CTAs, disclaimer; `.panel-dark` `#101309` footer with top radial lime glow, 4-col top grid (Brand/Dhaka/email/language pill + `PRODUCT`/`COMPANY`/`LEGAL`), disclaimer band, centered `DEVELOPED BY` Tafora SVG band, bottom split copyright row.

---

## 3. Motion System

- **Easing**: `cubic-bezier(0.16, 1, 0.3, 1)` (`--ease-out-expo`) & `cubic-bezier(0.22, 1, 0.36, 1)`.
- **Word-Mask Headline Reveal**: Words split inside `overflow-hidden` masks (with generous `pb-[0.34em] -mb-[0.34em]` so `g`/`y`/`p` and Bengali `ু`/`ূ`/`ৃ` descenders never clip), rising from `translateY(115%)`, `opacity: 0`, `blur(6px)` to `0 / 1 / 0` over `720ms`, staggered `45ms` per word (`aria-label` preserved on heading, split spans `aria-hidden="true"`).
- **Hero Fan Cards**: Staggered rise + settle into `-11/-5/0/5/11deg` on load, subtle scroll parallax drift, and gentle idle float (`7s–9s ease-in-out infinite`).
- **Scroll Reveals**: `IntersectionObserver` (`threshold: 0.15`, trigger once) fading + translating `16px -> 0` over `650ms` with `70ms` sibling stagger.
- **Counters**: `0 -> 1,100+`, `0 -> 4 min`, `0 -> 60 sec` over `1.6s` ease-out on first view (formatted in Bengali digits on `/bn`).
- **Interactive Controls**: `240ms` panel fade + `translateY(8px -> 0)` on Capabilities & Workspace switches; animated price swap on Monthly/Annual toggle; `320ms` smooth accordion height + `45deg` icon rotation on FAQ; cursor radial lime spotlight on Practice Area & Bento cards.
- **Reduced Motion**: `@media (prefers-reduced-motion: reduce)` + JS `useReducedMotion` check makes all headlines, cards, counters, marquee, and transitions immediately visible and static.
