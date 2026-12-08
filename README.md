# CIVORA: Connected Civic Ecosystem

> **Connecting People, Government, and Communities to Build Better Cities.**  
> *From Reporting Problems to Creating Collective Solutions.*

[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-1F6F54?style=flat-square)](https://voltakyy.github.io/civora/)
[![Theme](https://img.shields.io/badge/Techcomfest%202027-Smart%20Governance%20%26%20Public%20Service-1C2B24?style=flat-square)](#)
[![Frontend](https://img.shields.io/badge/Frontend-Next.js%2015%20%C2%B7%20TypeScript%20%C2%B7%20Tailwind%20v4-1F6F54?style=flat-square)](#)
[![Backend](https://img.shields.io/badge/Backend-Go%20%C2%B7%20Echo%20v4%20%C2%B7%20GORM-1C2B24?style=flat-square)](#)
[![Database](https://img.shields.io/badge/Database-PostgreSQL%2016%20%2F%20Local%20SQLite-F28C38?style=flat-square)](#)

> **Live Interactive Static Preview:** [https://voltakyy.github.io/civora/](https://voltakyy.github.io/civora/) (includes interactive Kota Semarang pilot simulation data, Leaflet map, Before/After slider, and 1-click multi-role preview without requiring a backend server).

**CIVORA** is a full-stack Civic Technology (CivicTech) web platform built for **Techcomfest 2027 (Smart Governance & Public Service)**. Rather than functioning as a one-way complaint inbox, CIVORA integrates citizen reporting, participatory proposals, public service directories, community mobilization, accountability timelines, and regional data analytics into a single connected civic ecosystem.

---

## Core Philosophy & Differentiation

> *"Masyarakat bukan hanya penerima layanan publik, tetapi juga bagian aktif dari proses pembangunan."*

Conventional reporting portals stop once a ticket is forwarded to a government agency. **CIVORA Action Network** introduces a parallel, accountable community track alongside official authority escalation:

```mermaid
flowchart LR
    A[Citizen Report + Map Pin + Photo] --> B[Duplicate Check & Smart Triage Hint]
    B --> C[Admin / Partner Verification]
    C -->|Authority Only| D1[Forwarded to Verified Partner Agency]
    C -->|Community Solvable / Hybrid| D2[CIVORA Action Network]
    D2 --> E[Verified Community / Campus Creates Activity]
    E --> F[Volunteers Register & Attend]
    F --> G[Before / After Impact Report Published]
    D1 --> H[Resolved + Immutable Audit Trail]
    G --> H
    H --> I[CIVORA Transparency & Insight Analytics]
```

---

## Ecosystem Modules

| Module | Purpose | Key Capabilities |
| :--- | :--- | :--- |
| **M1 · CIVORA Report** | Citizen Issue Reporting | Geo-located reports (Leaflet + OSM), photo upload, 400m radius duplicate detection, strict 7-status state machine, `report_status_logs` audit trail, Smart Triage Assistant |
| **M2 · CIVORA Voice** | Participatory Proposals | Public development proposals, 1-account-1-vote support, discussions, official partner responses, explicit non-binding participatory governance disclaimer |
| **M3 · CIVORA Service** | Public Service Directory | Searchable directory of requirements, step-by-step procedures, operating hours, contacts, and mandatory `source_name` + `last_verified_at` validation metadata |
| **M4 · CIVORA Community & Action Network** | Issue-to-Action & Volunteering | Matches verified `community_solvable` / `hybrid` issues with verified communities & campus organizations, transactional volunteer quota locks, attendance tracking, and Before/After impact reports |
| **M5 · CIVORA Transparency** | Public Accountability | Chronological immutable status feed, interactive Before/After split-slider comparisons, responsible actor & verified org attribution |
| **M6 · CIVORA Insight** | Civic Data Intelligence | Live KPI metrics (Verified Reports, Resolution Rate %, Median Resolution Hours, Volunteer Hours), Recharts visualizations, geospatial issue map, and UTF-8 CSV export |
| **Admin Governance** | Platform Trust & Safety | Organization verification queue, user account management, taxonomy management, curated service publishing, and system audit logs |

---

## Technical Architecture

CIVORA uses a **Modular Monolith** backend paired with a **Next.js App Router** frontend, styled with the **Gotong Royong** design system (`#1F6F54` Primary Forest Green, `#1C2B24` Deep Charcoal Ink, `#F28C38` Harvest Orange Accent, `#CDE7D8` Sage Mint, `#FAF8F3` Warm Cream Paper, `Plus Jakarta Sans` + `Inter`), architectural surfaces (dossier corner tags, stepped filter tabs, scoop event tickets), and **Lenis** smooth vertical-to-horizontal showcase navigation.

```text
civora/
├── apps/
│   ├── api/                        # Go + Echo v4 Modular Monolith
│   │   ├── cmd/server/             # API entrypoint
│   │   ├── migrations/             # Canonical PostgreSQL DDL (001_initial_schema.sql)
│   │   └── internal/
│   │       ├── domain/             # 20 GORM relational models
│   │       ├── platform/           # Config, DB (SQLite/PostgreSQL), JWT + httpOnly cookies, RBAC
│   │       ├── seed/               # Kota Semarang pilot simulation seeder + local SVG evidence
│   │       └── modules/            # auth, users, organizations, meta, reports, activities,
│   │                               # proposals, services, transparency, analytics, admin, uploads
│   └── web/                        # Next.js 15 (App Router, TypeScript, Tailwind CSS v4, Lenis)
│       └── src/
│           ├── app/                # Public pages + /dashboard/* workspace + runtime /api/v1 proxy
│           ├── components/         # Gotong Royong primitives, SmoothScrollProvider, motion, Leaflet CivicMap, Recharts, Before/After slider
│           └── lib/                # Types, API client, formatters
├── deploy/                         # VPS Deployment Guide, Caddyfile & systemd units
├── docs/                           # PRD & 5-minute Techcomfest demo script
├── scripts/                        # One-command local startup script
├── docker-compose.yml              # Local VPS stack: postgres:16-alpine + api + web
└── Makefile                        # Dev, test, build, VPS & database backup targets
```

### Dual Local Database Architecture
- **Local Development:** Pure-Go SQLite (`apps/api/data/civora.db` with `WAL` and `FOREIGN KEYS` enabled) that runs immediately with zero external database setup.
- **VPS Production:** Local PostgreSQL 16 container via `docker-compose.yml` (or native PostgreSQL) activated automatically when `DATABASE_URL=postgres://...` is configured.

---

## Quick Start (Local Development)

### Prerequisites
- Go `1.22+`
- Node.js `20+` & `npm`

### Run in One Command
```bash
./scripts/start-local.sh
```
This builds and starts:
- **Go API Server:** `http://localhost:8080` (auto-migrates & seeds Kota Semarang pilot simulation data on first boot)
- **Next.js Web App:** `http://localhost:3000` (proxies `/api/v1/*` and `/uploads/*` at runtime via `API_INTERNAL_URL`)

---

## Demo Accounts (1-Click Login on `/login`)

All seeded simulation accounts use password **`civora2027`**:

| Role | Email | Capabilities |
| :--- | :--- | :--- |
| **Citizen & Volunteer** | `warga@civora.id` | Submit reports, use Smart Triage, vote on proposals, register as volunteer |
| **Verified Community Org** | `komunitas@civora.id` | Convert Action Network issues into activities, manage attendance, publish Before/After impact |
| **Authority Partner (Simulated)** | `dinas@civora.id` | Review escalated reports, update progress, post official proposal responses |
| **Administrator** | `admin@civora.id` | Verify organizations, moderate & classify reports, manage users, categories & audit logs |

---

## Verification & Testing

```bash
# Run Go unit & end-to-end API integration tests
cd apps/api && go test -v ./...

# Run frontend TypeScript check & production build
cd apps/web && npx tsc --noEmit && npm run build
```

---

## VPS Deployment (Local PostgreSQL)

```bash
cp .env.example .env
# Update POSTGRES_PASSWORD and JWT_SECRET with strong secrets
docker compose up -d --build
```

For HTTPS reverse proxy setup (`Caddyfile`), non-Docker `systemd` unit files, and database backup commands, see [deploy/VPS_DEPLOYMENT.md](deploy/VPS_DEPLOYMENT.md).

---

## Governance & Data Integrity Commitment

- CIVORA respects the legal authority of government institutions and never claims automated enforcement or official government integration without verified partnership.
- All demonstration records are explicitly tagged `is_simulated = true` and surfaced with **Simulasi Pilot** badges in the UI.
- Citizen support votes in **CIVORA Voice** represent participatory community input rather than automated budget decisions.
- Automatic triage recommendations include an explicit human-in-the-loop disclaimer.
