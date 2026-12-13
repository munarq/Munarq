# CLAUDE.md — MUNΛRQ Platform Guide

> **Principle:** *The website is infrastructure. The tools are modules. The content is dynamic. The visual identity is permanent.*

This file is the canonical technical and design briefing for **MUNΛRQ** (Biocultural & Computational Architecture Platform). Read this together with:
- `MUNARQ_PLATFORM_ARCHITECTURE_v1.0.md` — Two-layer architecture, database, auth, API contracts, and env vars
- `MUNARQ_HOMEPAGE_SPEC_V2.0.1.md` — Editorial homepage specification (`/`)
- `MUNARQ_PROJECTS_SPEC_V2.0.2.md` — Projects catalog & dossier specification (`/projects`, `/projects/:slug`)
- `README.md` — Repository quickstart

---

## 1. Platform Status & Roadmap

| Track | Status | Scope |
|---|---|---|
| **`PLATFORM_STABILITY V2.1`** | **FROZEN** | Layer 01 core infrastructure (`server.ts`, `src/db/*`, `src/middleware/auth.ts`, `/api/*`, hybrid `native`/`embedded`/`external` module registry). **Do not modify DB schema or API contracts during `WEBSITE_EXPERIENCE V2.0.x`.** |
| **`WEBSITE_EXPERIENCE V2.0.1`** | **COMPLETED** | Editorial homepage (`/`), Brand Book 2.5 + Tapia tokens, directional hero gradient, preserved photographic tones, SI/CO₂e notation, full Spanish navigation (`Estudio · Proyectos · Investigación · Herramientas · Recursos · Contacto`). |
| **`WEBSITE_EXPERIENCE V2.0.2`** | **COMPLETED** | Projects index (`/projects`) & dossier (`/projects/:slug`), in-page SVG architectural drawing switcher (`Planta` / `Corte` / `Axonométrico`), materiality & A1–A3 `CO₂e` methodology disclosure. |
| **`WEBSITE_EXPERIENCE V2.0.3`** | **NEXT** | Research publication system (`/research`, `/research/:slug` — `src/website/ResearchPage.tsx`). |
| **`WEBSITE_EXPERIENCE V2.0.4`** | **PLANNED** | Tools catalog & module runner UX refinement (`/tools`, `/tools/:slug` — `src/website/ToolsCatalogPage.tsx`). |
| **`WEBSITE_EXPERIENCE V2.0.5`** | **PLANNED** | Studio, Resources, Contact polish, cross-breakpoint responsive pass, accessibility & performance audit. |

---

## 2. Two-Layer Architecture

### Layer 01 — Core Infrastructure (Permanent & Frozen)
- **Unified Server (`server.ts`):** Single Express 4 server mounting `vite.middlewares` in dev (`npm run dev` on port `3000`) and serving static `dist/` in production (`port 8080`). Calls `app.set("trust proxy", 1)`.
- **Database (`src/db/schema.ts`, `src/db/index.ts`, `src/db/repository.ts`):** Cloud SQL PostgreSQL via Drizzle ORM + `pg.Pool`.
  - **8 Tables:** `users`, `projects`, `research_articles`, `modules`, `resources`, `media_assets`, `site_settings`, `rfp_leads`.
  - **Important:** Updating `src/cms/seedDefaults.ts` only affects fresh/empty tables; existing live PostgreSQL rows in `site_settings` or `projects` remain unchanged unless updated via `/admin` CMS or SQL.
- **Auth (`src/lib/firebase.ts`, `src/lib/firebase-admin.ts`, `src/middleware/auth.ts`):**
  - Client authenticates with Google via Firebase (`firebase-applet-config.json`).
  - Server requires valid Firebase ID token (`401`), verified email (`email_verified === true`), and server-checked `ADMIN_EMAILS` allowlist (`arqmoonu@gmail.com`, `munarq.studio@gmail.com`; returns `403` otherwise).
- **Routing & CMS Hydration (`src/core/routing/Router.tsx`, `src/cms/CmsContext.tsx`):**
  - History-API SPA routes: `/`, `/studio`, `/projects`, `/projects/:slug`, `/research`, `/research/:slug`, `/tools`, `/tools/:slug`, `/resources`, `/resources/:slug`, `/contact`, `/admin`.
  - Hydrates from `GET /api/cms/bootstrap` with fallback to `src/cms/seedDefaults.ts`.

### Layer 02 — Expandable Modules (`src/modules/`)
Tools are managed in PostgreSQL (`modules` table) via `HybridModuleRunner` (`src/modules/registry.tsx`):
1. **`native`** — Built-in React modules registered in `NATIVE_MODULE_COMPONENTS`:
   - `structural-beam-lab` (`src/modules/structural/StructuralBeamLab.tsx`)
   - `envelope-thermal-matrix` (`src/modules/environmental/EnvelopeThermalCalc.tsx`)
   - `carbon-transect-estimator` (`src/modules/computational/CarbonTransectCalc.tsx`)
2. **`embedded`** — Cross-origin HTTP(S) apps rendered inside a strict iframe (`sandbox="allow-scripts allow-forms"`, `referrerPolicy="no-referrer"`, no `allow-same-origin`).
3. **`external`** — Standalone apps, Dynamo packages, or external URLs linked cleanly with URL scheme validation (`sanitizeSafeHref`).

---

## 3. Visual & Editorial Constitution (Brand Book 2.5 + Tapia)

Strictly enforce these rules in `src/index.css` and all components:
- **Geometry:** `0px` `border-radius` everywhere (`border-radius: 0 !important`), **zero** box shadows (`box-shadow: none !important`), depth defined solely by `1px` structural hairlines and tonal surfaces.
- **Color Palette:**
  - Concrete White `#F5F5F5` (`concrete`), Pure White `#FFFFFF` (`pure`), Greige `#E8E6DF` (`greige`)
  - Onyx `#1A1A1A` (`onyx`), Carbon `#555555` (`carbon`), Dark Canvas `#121212` (`dark-canvas`), Dark Surface `#1A1A1A` (`dark-surface`)
  - Moss Green `#61752D` (`moss`) / `#8ba83b` (`moss-bright`)
- **Typography (4 closed font roles):**
  - `Cormorant` (`font-serif`): Editorial display headlines and project/article titles.
  - `Inter` (`font-sans`): Reading prose and body paragraphs.
  - `Barlow` (`font-ui`): Section indices, uppercase micro-labels (`tracking-editorial`), buttons, and technical UI sheets.
  - `Space Mono` (`font-mono`): Only SVG dimensions/cotas, coordinates, dates, versions, and `tabular-nums` data.
- **Photography & Motion:**
  - Images default to `grayscale(1)` at rest and transition smoothly (`600ms cubic-bezier(0.16, 1, 0.3, 1)`) to full color with `scale(1.03)` on hover.
  - Preserve shadow tones (`brightness-[0.98] contrast-[1.03]` over neutral `bg-greige` / `dark:bg-dark-surface`). Do not crush shadow detail with overly dark uniform overlays.
  - Honor `prefers-reduced-motion: reduce`.
- **Language & Technical Notation:**
  - **Spanish** is the unified UI language across navigation, headings, buttons, and labels (`Estudio`, `Proyectos`, `Investigación`, `Herramientas`, `Recursos`, `Contacto`).
  - **Standardized SI & Carbon Units (`src/core/architecture/formatters.ts`):** `m²`, `m`, `m s. n. m.`, `CO₂e`. Quantitative carbon savings must include the preliminary **A1–A3 (EN 15804)** methodological baseline disclosure.
- **Homepage Discipline:** Keep interactive calculators/widgets inside `/tools/:slug`, never embedded as operational forms on `/`.

---

## 4. Repository Map

```text
.
├── server.ts                          # Unified Express + Vite dev/prod server, API routes & audit logs
├── firebase-applet-config.json        # Public Firebase Auth config
├── .env.example                       # Verified env vars (SQL_*, ADMIN_EMAILS, GEMINI_API_KEY, etc.)
├── MUNARQ_PLATFORM_ARCHITECTURE_v1.0.md
├── MUNARQ_HOMEPAGE_SPEC_V2.0.1.md
├── MUNARQ_PROJECTS_SPEC_V2.0.2.md
└── src/
    ├── App.tsx                        # Route switcher, modal state & lazy pages
    ├── index.css                      # Tailwind v4 @theme tokens, zero-radius & grayscale rules
    ├── cms/
    │   ├── CmsContext.tsx             # Global CMS bootstrap provider (useCms)
    │   ├── cmsClient.ts               # Client API helpers + authFetch
    │   └── seedDefaults.ts            # Spanish default nav, projects, research, tools, resources, media
    ├── components/
    │   ├── ProjectBlueprintModal.tsx  # Full-sheet printable SVG blueprint modal
    │   ├── BriefModal.tsx             # Architectural RFP modal
    │   └── ContactModal.tsx           # Direct inquiry modal
    ├── core/
    │   ├── architecture/
    │   │   ├── ProjectDrawings.tsx    # Shared Plan / Section / Axonometric SVG generators
    │   │   └── formatters.ts          # Datum, span, CO₂e & A1–A3 methodology formatters
    │   ├── layout/                    # Navbar.tsx, Footer.tsx
    │   ├── media/assetMap.ts          # resolveMediaSrc() & sanitizeSafeHref()
    │   ├── routing/Router.tsx         # SPA History router + Link
    │   └── types/platform.ts          # Core TypeScript domain types
    ├── db/                            # schema.ts, index.ts, repository.ts, drizzle.config.ts
    ├── lib/
    │   ├── firebase.ts / firebase-admin.ts
    │   ├── structuralCalc.ts          # Beam/structural calculations
    │   └── __tests__/                 # structuralCalc, rfpEndpoint, platformAcceptance (26 tests)
    ├── middleware/auth.ts             # requireAuth + requireAdmin
    ├── modules/registry.tsx           # HybridModuleRunner (native / embedded / external)
    └── website/                       # HomePage, StudioPage, ProjectsPage, ResearchPage,
                                       # ToolsCatalogPage, ResourcesPage, ContactPage, AdminPage
```

---

## 5. Development & Verification Commands

```bash
npm ci           # Install dependencies matching package-lock.json
npm run dev      # Start unified Express + Vite server on http://localhost:3000
npm run lint     # TypeScript strict check (tsc --noEmit)
npm test         # Run Vitest suite (vitest run — currently 26/26 passing)
npm run build    # Production bundle (dist/ + dist/server.js)
```

### Verified Environment Variables (Exact Names)
Do **not** invent `DATABASE_URL`, `FIREBASE_PRIVATE_KEY`, or `SESSION_SECRET`. The codebase reads:
- `SQL_HOST`, `SQL_USER`, `SQL_PASSWORD`, `SQL_DB_NAME` (plus `SQL_ADMIN_USER` / `SQL_ADMIN_PASSWORD` for Drizzle pushes)
- `ADMIN_EMAILS`, `GEMINI_API_KEY`, `RFP_WEBHOOK_URL`, `STRICT_MODE`, `PORT`, `APP_URL`

---

## 6. Rules for AI Collaboration on This Repo

1. **Preserve Frozen Contracts:** Never alter `src/db/schema.ts`, `/api/*` payloads, or `Platform` TypeScript interfaces during `WEBSITE_EXPERIENCE V2.0.x`. Document desired schema additions (e.g., `galleryKeys`, `creditsJson`) in spec docs for a future Core V3 migration instead of modifying tables now.
2. **CMS-First Content:** Every page must render dynamically from `useCms()` and `resolveMediaSrc()`, preserving full compatibility with `/admin` edits.
3. **Security Hygiene:**
   - Never relax `sandbox="allow-scripts allow-forms"` on embedded module iframes.
   - Never bypass `requireAuth` / `requireAdmin` or weaken slug/URL validation (`sanitizeSafeUrl` / `sanitizeSafeHref`).
   - Keep `TypeScript` clean (`tsc --noEmit` returns `string | null` from `resolveMediaSrc`, so pass `?? undefined` to `<img src>`).
4. **Always Verify Before Claiming Done:** Run `npm run lint`, `npm test`, and `npm run build` after changes, and verify HTTP responses against `/api/cms/bootstrap` when content or routing changes.
