# MUNΛRQ — Platform Architecture & Technical Governance (v1.0)

**Principle:** *The website is infrastructure. The tools are modules. The content is dynamic. The visual identity is permanent.*

---

## 1. Two-Layer Platform Architecture

### Layer 01 — Core Infrastructure (Permanent)
- **Visual System:** MUNΛRQ Brand Book 2.5 + Tapia design tokens (`Concrete White #F5F5F5`, `Onyx #1A1A1A`, `Moss Green #61752D` / `#8ba83b`, `Greige #E8E6DF`; fonts `Cormorant`, `Barlow`, `Inter`, `Space Mono`; 0px border-radius, zero shadows, 1px hairline dividers).
- **Navigation & Routing (`src/core/routing/Router.tsx`):** History-API SPA routing synchronized with dynamic CMS navigation settings:
  - `/` — Editorial Homepage
  - `/studio` — Practice, Manifesto & Methodology
  - `/projects` & `/projects/:slug` — Selected & Archived Works
  - `/research` & `/research/:slug` — Field Notes, Materials & Bioclimatic Research
  - `/tools` & `/tools/:slug` — Hybrid Computational Tools Catalog & Runner
  - `/resources` & `/resources/:slug` — BIM / Excel / Digital Products
  - `/contact` — Direct Studio Inquiry & Project Brief
  - `/admin` — Protected Firebase-authenticated CMS Console
- **Global Layout (`src/core/layout/Navbar.tsx`, `src/core/layout/Footer.tsx`)**
- **Data Hydration (`src/cms/CmsContext.tsx`, `src/cms/cmsClient.ts`):** Loads `/api/cms/bootstrap` from PostgreSQL on boot with deterministic fallback to `src/cms/seedDefaults.ts` when running without a database.

### Layer 02 — Expandable Modules (`src/modules/`)
Tools are registered in PostgreSQL (`modules` table) and resolved at runtime via `HybridModuleRunner` (`src/modules/registry.tsx`):

1. **`native`** — Built-in React modules mapped by `nativeComponentKey` (`structural-beam-lab`, `envelope-thermal-matrix`, `carbon-transect-estimator`).
2. **`embedded`** — Independently deployed apps rendered inside a sandboxed `<iframe>` (`sandbox="allow-scripts allow-same-origin allow-forms"`) with URL scheme validation (`https://` / `http://` / relative `/`).
3. **`external`** — Standalone tools, Dynamo packages, or external micro-apps linked directly from `/tools/:slug` without modifying core React code.

---

## 2. Database Schema (PostgreSQL / Drizzle ORM)

Defined in `src/db/schema.ts` and connected lazily via `pg.Pool` in `src/db/index.ts`.

| Table | Purpose | Primary Key / Unique |
| --- | --- | --- |
| `users` | Authenticated user records & server-assigned role (`admin` / `viewer`) | `id`, unique `uid` |
| `projects` | Architectural portfolio projects & tectonic metadata | `id`, unique `slug` |
| `research_articles` | Research notes, discipline taxonomy, summaries & PDF links | `id`, unique `slug` |
| `modules` | `MunarqModule` registry (`native`, `embedded`, `external`) | `id`, unique `slug` |
| `resources` | Digital products, versions, MXN pricing, specs & payment links | `id`, unique `slug` |
| `media_assets` | Central media registry (`asset:*` keys or `https://` URLs) | `id`, unique `key` |
| `site_settings` | JSON configuration (`navigation`, `homepage`) | `id`, unique `key` |
| `rfp_leads` | Incoming studio inquiries & technical RFP leads with triage status | `id`, unique `reference_id` |

### Seeding & Lifecycle Rules
- First call to `getCmsBootstrap()` triggers idempotent `ensureCmsSeeded()` (`src/db/repository.ts`), inserting canonical defaults only into empty tables.
- Public `/api/cms/bootstrap` returns only active records:
  - Projects & Research: `status === "PUBLISHED"`
  - Modules: `status === "PUBLISHED" || status === "BETA"`
  - Resources: `status !== "archived"`
- Admin `/api/admin/cms` returns all records including `DRAFT` and `ARCHIVED`.

---

## 3. Authentication & Authorization

- **Client SDK (`src/lib/firebase.ts`):** Reads public Firebase client configuration from static `firebase-applet-config.json`. Uses Google Sign-In (`signInWithPopup`) and attaches `Authorization: Bearer <idToken>` via `authFetch`.
- **Server Verification (`src/lib/firebase-admin.ts`, `src/middleware/auth.ts`, `server.ts`):**
  - `requireAuth` verifies the Firebase ID token using `adminAuth.verifyIdToken(token)` and returns `401` if missing or invalid.
  - `requireAdmin` synchronizes the authenticated user in PostgreSQL via `getOrCreateUser()` and evaluates `isConfiguredAdminEmail(email)`. Non-admin users receive `403 Forbidden`.
  - Default admin allowlist: `arqmoonu@gmail.com`, `munarq.studio@gmail.com`, extendable via `ADMIN_EMAILS`.

---

## 4. Verified Environment Variables

These are the **exact** environment variables read by the codebase (do **not** use `DATABASE_URL`, `FIREBASE_PRIVATE_KEY`, `SESSION_SECRET`, or `API_BASE_URL` unless refactored):

| Variable | Required | Where Used | Purpose |
| --- | --- | --- | --- |
| `SQL_HOST` | Yes (Cloud SQL) | `src/db/index.ts`, `src/db/drizzle.config.ts` | Cloud SQL PostgreSQL host (auto-injected in AI Studio Cloud SQL runtime) |
| `SQL_USER` | Yes (Cloud SQL) | `src/db/index.ts` | Application PostgreSQL user |
| `SQL_PASSWORD` | Yes (Cloud SQL) | `src/db/index.ts` | Application PostgreSQL password |
| `SQL_DB_NAME` | Yes (Cloud SQL) | `src/db/index.ts`, `src/db/drizzle.config.ts` | PostgreSQL database name |
| `SQL_ADMIN_USER` | Migrations only | `src/db/drizzle.config.ts` | Schema push / migration user |
| `SQL_ADMIN_PASSWORD` | Migrations only | `src/db/drizzle.config.ts` | Schema push / migration password |
| `GEMINI_API_KEY` | Optional | `server.ts` (`/api/analyze`) | Enables Gemini structural commentary; degrades cleanly to deterministic fallback if unset |
| `ADMIN_EMAILS` | Optional | `src/middleware/auth.ts` | Comma-separated override/extension for authorized `/admin` Google emails |
| `RFP_WEBHOOK_URL` | Optional | `server.ts` (`/api/rfp`) | Optional secondary webhook notification channel for leads |
| `STRICT_MODE` | Optional | `server.ts` | Enforces fail-fast persistence checks (`"true"` / unset) |
| `PORT` / `API_PORT` | Optional | `server.ts` | Production HTTP port (`8080` default) / local API port (`3001` default) |
| `APP_URL` | Optional | Deployment metadata | Public domain reference |

Firebase client & admin initialization relies on `firebase-applet-config.json` (`projectId`, `apiKey`, `authDomain`), not separate `FIREBASE_*` env vars.

---

## 5. API Contracts

### Public Endpoints
- `GET /api/health` — Returns runtime flags `{ ok, gemini, database, demoMode, strict, ts }`.
- `GET /api/cms/bootstrap` — Returns published `projects`, `research`, `modules`, `resources`, `media`, `navigation`, `homepage`.
- `POST /api/rfp` — Validates, rate-limits (5/min per IP), checks honeypot & fill duration, persists lead to PostgreSQL (`rfp_leads`) and local atomic fallback.
- `POST /api/analyze` — Structural beam commentary via Gemini (`gemini-2.5-flash`) with deterministic fallback and rate limiting (20/min per IP).

### Protected Admin Endpoints (`requireAuth` + `requireAdmin`)
- `GET /api/admin/me` — Returns current authenticated profile & `isAdmin` boolean (`requireAuth` only).
- `GET /api/admin/cms` — Returns full catalog (including drafts/archived) + `rfp_leads`.
- `PUT /api/admin/projects` & `DELETE /api/admin/projects/:slug`
- `PUT /api/admin/research` & `DELETE /api/admin/research/:slug`
- `PUT /api/admin/modules` & `DELETE /api/admin/modules/:slug`
- `PUT /api/admin/resources` & `DELETE /api/admin/resources/:slug`
- `PUT /api/admin/media` & `DELETE /api/admin/media/:key`
- `PUT /api/admin/settings/:key` (`navigation` | `homepage`)
- `PATCH /api/admin/leads/:referenceId` (`new` | `contacted` | `qualified` | `archived`)

---

## 6. Verification & Release Checklist

1. **Runtime & Database Health:** Verify `GET /api/health` returns `"ok": true` and `"database": true`.
2. **Auth Boundary:** Verify unauthenticated `GET /api/admin/cms` returns `401` and unauthorized Google accounts receive `403`.
3. **CMS Modularity Test:**
   - Sign in at `/admin` with `arqmoonu@gmail.com`.
   - Create `MUNΛRQ Test Module` (category `BIM`, status `PUBLISHED`) → confirm visibility under `/tools`.
   - Update version to `1.1.0` → confirm live update without code changes.
   - Change status to `ARCHIVED` (or delete) → confirm removal from `/tools`.
4. **Build & Test Suite:**
   - `npm run lint` (`tsc --noEmit`)
   - `npm test` (`vitest run`)
   - `npm run build` (`vite build && esbuild server.ts ...`)
5. **Backups & Recovery:** Enable automated Cloud SQL daily backups in Google Cloud Console (`influential-return-ndrm3` / `ai-studio-785e505f`, region `us-west1`).
