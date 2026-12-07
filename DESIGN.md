---
name: CIVORA
description: Gotong Royong civic design system for Connected Civic Ecosystem (Techcomfest 2027)
colors:
  primary: "#1F6F54"
  primary-hover: "#175540"
  secondary: "#1C2B24"
  secondary-hover: "#2C4137"
  accent: "#F28C38"
  accent-hover: "#E07B28"
  accent-soft: "#CDE7D8"
  accent-wash: "#E9F5EE"
  canvas-bg: "#FAF8F3"
  surface: "#FFFFFF"
  surface-subtle: "#F5F2EA"
  ink-heading: "#1C2B24"
  ink-body: "#43544B"
  ink-muted: "#55685E"
  border-subtle: "#DCE4DB"
  border-strong: "#6D8276"
  success: "#1F6F54"
  success-bg: "#E9F5EE"
  warning: "#9A4F0C"
  warning-bg: #FDF2E6
  danger: "#A93232"
  danger-bg: "#FBECEC"
typography:
  display:
    fontFamily: "Plus Jakarta Sans, system-ui, -apple-system, sans-serif"
    fontSize: "3rem"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Plus Jakarta Sans, system-ui, -apple-system, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Plus Jakarta Sans, system-ui, -apple-system, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 700
    lineHeight: 1.35
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Inter, system-ui, -apple-system, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "0em"
  label:
    fontFamily: "Inter, system-ui, -apple-system, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "0.02em"
rounded:
  sm: "8px"
  md: "12px"
  lg: "18px"
  shell: "24px"
  pill: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "48px"
  section: "80px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.surface}"
    rounded: "{rounded.md}"
    padding: "12px 24px"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  button-secondary:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.surface}"
    rounded: "{rounded.md}"
    padding: "10px 16px"
  card-shell:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink-body}"
    rounded: "{rounded.lg}"
    padding: "24px"
---

# Design System: CIVORA

## Overview

**Creative North Star: "Civic Proof Ledger (Gotong Royong)"**

CIVORA adopts the warm, communal **Gotong Royong** visual system so citizen problem reporting, community volunteer action, and local government accountability feel distinctly Indonesian, approachable, and trustworthy. Rather than cold blue govtech stereotypes or neon AI templates, pages rest on warm cream paper (`#FAF8F3`), crisp white evidence panels (`#FFFFFF`), forest green primary actions (`#1F6F54`), deep forest charcoal structural anchors (`#1C2B24`), soft sage mint washes (`#CDE7D8`), and warm harvest orange focal highlights (`#F28C38`).

Information density balances persuade-first clarity on the homepage (leading immediately with live telemetry, Before/After evidence, and geospatial mapping) with scannable lists and structured controls across operational routes.

**Key Characteristics:**
- Warm communal green (`#1F6F54`) and harvest orange (`#F28C38`) anchored by `#1C2B24` typography over `#FAF8F3` warm cream paper.
- Self-hosted `Plus Jakarta Sans` + `Inter` pairing with `.tabular-nums` alignment on all KPIs, dates, and tracking codes (`CVR-2027-XXXX`).
- Double-bezel signature containers (`civic-shell-outer` + `civic-shell-inner`) reserved strictly for high-value proof artifacts (Live Ecosystem Pulse, Before/After comparison, active module explorer).
- Full keyboard accessibility, visible focus outlines, and honest loading/empty/offline states.

## Colors

The palette builds strictly from the five pinned **Gotong Royong** swatches plus hue-tinted warm forest neutrals for body copy and boundaries.

### Primary
- **Gotong Royong Green** (`#1F6F54`): Primary CTA buttons, tracking codes, resolution gauge arc, and verified community actions (`6.07:1` with `#FFFFFF`, `5.72:1` on `#FAF8F3`).
- **Deep Forest Green Hover** (`#175540`): Hover state for primary buttons (`8.71:1` with `#FFFFFF`).

### Secondary (Deep Structural Anchor)
- **Forest Charcoal** (`#1C2B24`): Headings, top navigation mark, dark callout strips, closing demo band, and footer ground (`13.93:1` on `#FAF8F3`, `14.78:1` on `#FFFFFF`).
- **Forest Charcoal Hover** (`#2C4137`): Hover state for secondary dark buttons.

### Accent & Soft Highlight
- **Harvest Orange** (`#F28C38`): Earned energy accent used for CTAs on dark `#1C2B24` surfaces (`Audit Publik`, `Buka Portal Demo 1-Klik`), focus accent on comparison handles, and map callouts (`6.04:1` paired strictly with `#1C2B24` dark text; **never** pair with white text).
- **Harvest Orange Hover** (`#E07B28`): Hover state on `#F28C38` buttons (`4.95:1` with `#1C2B24`).
- **Soft Sage Mint** (`#CDE7D8`) & **Sage Wash** (`#E9F5EE`): Active tab washes, timeline step pills, soft badges, and `#CDE7D8` highlighted headings on `#1C2B24` surfaces (`11.28:1`).

### Neutral
- **Warm Cream Canvas** (`#FAF8F3`): Global page background.
- **Pure Surface** (`#FFFFFF`): Elevated cards, navbar, and double-bezel inner panels.
- **Warm Cream Inset** (`#F5F2EA`): Resting KPI blocks and subtle inset boxes.
- **Heading Forest Charcoal** (`#1C2B24`): High-contrast dark ink (`14.78:1` on white).
- **Sage Slate Body** (`#43544B`): Primary body copy (`7.59:1` on cream, `8.05:1` on white).
- **Accessible Muted Ink** (`#55685E`): Timestamps, helper captions, and metadata (`5.61:1` on cream, `5.95:1` on white).
- **Warm Structural Border** (`#DCE4DB`) & **Control Border** (`#6D8276`): Subtle hairline dividers (`#DCE4DB`) vs accessible interactive control borders (`4.11:1` on white).

### Named Rules
**The Accessible Orange Rule.** Never place white text directly on `#F28C38` (`2.45:1` fails WCAG AA); always pair `#F28C38` surfaces with `#1C2B24` dark ink (`6.04:1`).
**The Accessible Ink Rule.** Never use pale neutral grey below `#55685E` for readable captions, timestamps, or helper text on `#FFFFFF` or `#FAF8F3`.
**The Earned Accent Rule.** Reserve `#F28C38` and double-bezel frames for focal conversion points and verification artifacts, never every card on the page.

## Typography

**Display Font:** `Plus Jakarta Sans` (weights 500, 600, 700, 800, self-hosted via `@fontsource`).
**Body Font:** `Inter` (weights 400, 500, 600, 700, self-hosted via `@fontsource`).

**Character:** Geometric warmth in `Plus Jakarta Sans` complements Gotong Royong's human community voice, while `Inter` keeps dense report descriptions, metadata, and tracking codes crisp at small sizes.

### Hierarchy
- **Display** (`800`, `1.875rem` to `3rem`, line-height `1.1`, tracking `-0.03em`): Homepage `<h1>` statement.
- **Headline** (`700`, `1.5rem` to `1.875rem`, line-height `1.2`, tracking `-0.02em`): Section `<h2>` headings.
- **Title** (`700`, `1rem` to `1.125rem`, line-height `1.35`): Card and panel titles.
- **Body** (`400`, `0.875rem` to `1rem`, line-height `1.6`, max measure ~65ch): Narrative paragraphs and report descriptions.
- **Label** (`600`, `0.75rem`): Status pills, metadata tags, and tabular KPI captions.

## Layout & Motion

Content lives inside a `max-w-7xl` (`1280px`) centered container with responsive horizontal padding (`16px` mobile, `24px` tablet, `32px` desktop). Each page carries its own non-boxy silhouette and interactive motion without repeating generic grids:
1. **Homepage (`/`):** Reading progress rail (`ScrollProgressRail`), word-masked headline (`MaskedHeadline`), organic dark-leaf telemetry stage (`#1C2B24`) with animated SVG gauge + numeric counters (`CountUpValue`), pauseable marquee strip, sticky pinned **Vertical-to-Horizontal Scroll Gallery (`HorizontalScrollShowcase`, `[ 01 ]`)** gliding across 4 distinct visual panels, interactive dark selector (`[ 02 ]`), and zero-box ruled role strips (`[ 03 ]`).
2. **Public Pages:** Asymmetric open ledger rows with map-hover sync (`/issues`), perforated event ticket passes + SVG volunteer quota rings (`/community`), broadsheet #01 arch showcase + inline expanding accordions (`/voice`, `/services`), chamfered dark KPI cockpit + carousel (`/transparency`), and interactive closed-loop stage diagram (`/about`).
3. **Auth & Workspace:** Arch/leaf spacious forms (`/login`, `/register`, `/dashboard/reports/new`), top floating pill navigation (`DashboardShell`), unboxed hairline KPIs, and chamfered civic contribution passport (`/dashboard/profile`).

## Non-Boxy Shape Vocabulary

Instead of repeating uniform rounded-rectangle boxes across sections, CIVORA assigns distinct architectural geometry by role:
- **`.shape-leaf` / `.shape-leaf-flip`:** Organic `2.25rem 0.65rem 2.25rem 2.25rem` curve for telemetry stages, media thumbs, and profile forms.
- **`.shape-arch-soft`:** Monumental dome silhouette (`4.5rem 4.5rem 1.5rem 1.5rem`) for primary featured evidence, module stages, and top proposal spotlights.
- **`.shape-chamfer` / `.shape-chamfer-lg`:** Diagonal polygon cut corners (`22px`/`32px` clip-path) for KPI cockpits, readiness banners, and Geospatial map frames (interactive focus rings live strictly on unclipped inner controls).
- **`.shape-ticket`:** Perforated volunteer pass cards with radial notch seams and dashed vertical split dividers.
- **`.shape-diagonal-tab` & `.civic-ruled-row`:** Skewed index tags (`polygon`) and borderless hairline strips with animated left sweep indicators.

## Elevation & Depth

Surfaces pair open warm cream `#FAF8F3` paper strips with crisp `#FFFFFF` focal shapes and `#1C2B24` high-contrast anchors. Scroll reveals, counters, horizontal scrubbing, and accordions respect `prefers-reduced-motion` while remaining visible in SSR defaults.

## Components

### Kinetic & Motion Primitives (`components/ui/motion.tsx`)
- **`HorizontalScrollShowcase`:** Desktop sticky (`lg:sticky`) vertical-to-horizontal scroll rail with rAF transform scrubbing, slide indicators, and touch-carousel mobile layout.
- **`MaskedHeadline` & `RevealStage`:** Word-level upward clip-mask reveal and WAAPI intersection transitions (`slide-up`, `curtain`, `arch-unfold`).
- **`CountUpValue` & `ScrollProgressRail`:** Viewport-triggered numeric counters (`tabular-nums`) and top reading progress bar with desktop section waypoints.
- **Kinetic Pill (`KineticLink` / `KineticButton`):** Vertically rolling dual-span label paired with a rotating circular arrow badge (`--ease-studio`).

### Navigation & Dialogs
- **PublicNavbar & DashboardShell:** Floating rounded capsule navigation on desktop (`aria-current="page"`), collapsible dark-forest mobile drawer (`aria-expanded`, `Escape` dismiss), and top skip links.
- **Native Dialog (`Modal.tsx`):** Native HTML `<dialog>` opened with `showModal()`, `::backdrop` scroll containment (`overscroll-behavior: contain`), `@starting-style` entry transitions, backdrop pointer dismiss, and `Escape` close.

### Signature Component: BeforeAfterCard
- Interactive `16:10` split comparison powered by native `<input type="range">` (`touch-action: pan-y`, visually hidden `<label>`, `aria-valuetext`, `#F28C38` keyboard-focus ring on handle) with toggle to side-by-side comparison.

## Do's and Don'ts

### Do:
- **Do** pair `#F28C38` surfaces and badges exclusively with `#1C2B24` dark text.
- **Do** mark all demonstration records honestly with `Simulasi Pilot` and show real loading/empty/API-offline recovery states.
- **Do** use `.tabular-nums` on every KPI, tracking code, timestamp, and volunteer counter.

### Don't:
- **Don't** place white text on `#F28C38` (`2.45:1` fails contrast).
- **Don't** place eyebrow pill badges above `<h1>` headings or stack decorative sparkles/arrows on every button.
- **Don't** nest `<button>` inside `<Link>` (`<a>`); apply `buttonClasses()` directly to `<Link>`.
