# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

1. **Citizens & Volunteers (`citizen`):** Report neighborhood issues with map coordinates and photos, endorse/comment on reports and proposals, register for community volunteer activities.
2. **Verified Community & Educational Organizations (`community` / `educational`, `verified`):** Convert eligible reports (`community_solvable` / `hybrid`) into volunteer activities, manage attendance, and publish Before/After impact documentation.
3. **Authority Partners (`authority`, `verified`):** Review escalated reports (`authority_only` / `hybrid`), update progress, respond to participatory proposals, and manage public service entries.
4. **Administrators (`admin`):** Moderate reports, classify actionability, verify organizations, manage categories/users, and inspect system audit logs.

## Product Purpose

CIVORA is a Connected Civic Ecosystem built for Techcomfest 2027 (Smart Governance & Public Service). Instead of leaving citizen complaints in a one-way government inbox, CIVORA connects problem reporting, participatory proposals, public service directories, community mobilization, accountability timelines, and regional data analytics into one closed-loop workflow.

## Positioning

Unlike conventional one-way complaint portals, **CIVORA Action Network** creates an accountable community execution track alongside authority escalation: verified issues marked `community_solvable` or `hybrid` link directly to verified local communities and campuses, track volunteer attendance, and close the report loop with interactive Before/After evidence and append-only status audit logs.

## Operating Context

- Evaluated in a 5-minute Techcomfest 2027 live demonstration scenario centered on Kota Semarang pilot simulation data.
- Runs locally via Go + Echo API (`:8080`, SQLite/PostgreSQL) and Next.js 15 App Router frontend (`:3000`, proxying `/api/v1/*` and `/uploads/*`).
- Operates under explicit governance transparency commitments: all demonstration entities are flagged `is_simulated = true` with pilot badges, citizen votes are labeled non-binding participatory input, and automated triage suggestions display a human-in-the-loop disclaimer.

## Capabilities and Constraints

- **M1 CIVORA Report:** Geo-located reporting (Leaflet + OpenStreetMap), photo uploads (JPG/PNG/WEBP <= 5MB), 400m Haversine duplicate detection, deterministic Smart Triage Assistant, 7-status state machine, and append-only `report_status_logs`.
- **M2 CIVORA Voice:** Participatory development proposals, 1-account-1-vote support, discussions, and official partner responses.
- **M3 CIVORA Service:** Searchable public service directory with mandatory `source_name` and `last_verified_at` validation metadata.
- **M4 CIVORA Community & Action Network:** Verified community directory, volunteer activities linked to reports, quota tracking, attendance, and Before/After impact reports.
- **M5 & M6 CIVORA Transparency & Insight:** Chronological status feed, interactive Before/After split-slider comparisons, live KPI metrics (Verified Reports, Resolution Rate %, Median Resolution Hours, Volunteer Hours), Recharts visualizations, geospatial map, and UTF-8 CSV export.
- **Constraint:** No automated claims of live government API integration; all UI copy must be in clear Indonesian matching the existing portal.

## Brand Commitments

- **Brand Name:** CIVORA (Connected Civic Ecosystem).
- **Color Direction (Gotong Royong):** Deep Forest Green (`#1F6F54`) primary action & communal identity, Deep Forest Charcoal (`#1C2B24`) typography & high-contrast callout anchor, Warm Harvest Orange (`#F28C38`) focal accent (paired strictly with `#1C2B24` dark ink), Soft Sage Mint (`#CDE7D8` / `#E9F5EE`) soft highlight, Warm Cream Paper (`#FAF8F3`) background, Crisp Surface (`#FFFFFF`), and harmonized semantic status hues.
- **Typography:** `Plus Jakarta Sans` (display/headings) and `Inter` (body/UI), self-hosted via `@fontsource`.
- **Structural References Pinned by Team UI/UX Lead:**
  - Landing page section pacing & editorial visual showcase rhythm inspired by the provided Hatypo reference (`hatypo_source_code.zip`).
  - Inline KPI clarity, interactive dashboard bento balance, and visual proof focus inspired by the `heal.me` and `Solara` UI references.
  - Calm, uncrowded whitespace and clear control hierarchy inspired by the `HOMELLO` reference.

## Evidence on Hand

- Seeded Kota Semarang simulation dataset served by the Go API (`apps/api/internal/seed/seed.go`) including 8 reports across all 7 statuses, 5 organizations (1 pending), 4 activities (2 completed with Before/After SVG documentation in `/uploads/demo-*.svg`), 4 proposals, and 5 curated public services.
- Note: No real external testimonials or customer logo bars exist; never fabricate metrics or social proof.

## Product Principles

1. **Issue-to-Action Continuity:** Show the complete loop from problem pin to verified Before/After resolution.
2. **Governance Honesty:** Clearly distinguish simulated pilot data and non-binding suggestions from official authority decisions.
3. **High-Trust Clarity:** Keep civic metrics scannable, tabular, and backed by verifiable database definitions.
4. **Inclusive Access:** Meet WCAG AA contrast, full keyboard navigation, and crisp mobile reflow for citizens on any device.
