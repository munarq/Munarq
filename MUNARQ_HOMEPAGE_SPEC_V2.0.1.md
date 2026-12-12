# MUNΛRQ — Homepage Specification (`WEBSITE_EXPERIENCE V2.0.1`)

**Scope:** Presentation and interaction architecture for `/` (`src/website/HomePage.tsx`) and global visual foundation (`src/index.css`, `src/core/layout/Navbar.tsx`, `src/core/layout/Footer.tsx`).  
**Constraint:** **Zero** changes to PostgreSQL schema, `/api/*` endpoints, or CMS data types (`HomepageSettings`, `ProjectItem`, `ResearchArticle`, `MunarqModule`, `ResourceItem`, `MediaAssetItem`).

---

## 1. Design Objectives

1. **Editorial rather than corporate/dashboard:** Architecture and material photography lead the visual hierarchy; interactive calculators belong in `/tools/:slug`, not embedded as form widgets on the homepage.
2. **Publication rhythm:** Generous vertical breathing room (`py-28 md:py-40`), strict 12-column architectural grid (`max-w-[1600px]`), `0px` corner radius, zero drop shadows, and `1px` structural hairlines.
3. **Closed design tokens (Brand Book 2.5 + Tapia):**
   - **Colors:** Concrete White (`#F5F5F5`), Pure White (`#FFFFFF`), Greige (`#E8E6DF`), Onyx (`#1A1A1A`), Dark Canvas (`#121212`), Moss Green (`#61752D` / `#8ba83b`).
   - **Typography:**
     - `Cormorant` (`font-serif`): Editorial display titles (`clamp(2.75rem, 9.5vw, 10rem)` hero, `text-5xl md:text-7xl` section heads).
     - `Inter` (`font-sans`): Narrative prose (`max-w-prose`, `leading-relaxed`).
     - `Barlow` (`font-ui`): Section indices, uppercase micro-labels (`10px`, `tracking-editorial`), and links/CTAs.
     - `Space Mono` (`font-mono`): Coordinates, tectonic datums, publication dates, version tags, and tabular counts (`tabular-nums`).
4. **100% CMS-driven content:** Every text block, featured project, research preview, featured module, resource summary, and image resolves dynamically via `useCms()` and `resolveMediaSrc()`.

---

## 2. Section Hierarchy (`/` Route)

| Order | Section | Background | Content Source (`useCms()`) | Purpose |
|---|---|---|---|---|
| **00** | **Hero Opening** | `bg-dark-canvas` | `homepage.heroImageKey`, `heroKicker`, `heroTitle*`, `heroDescription`, `studioLocation` | Full-viewport architectural photograph, subtle chiaroscuro scrim + Tapia grid, restrained title & 3-column datum bar (`Sede`, `Archivo 01–04`, `Contacto`). |
| **01** | **Selected Works** | `bg-concrete` / `dark:bg-dark-canvas` | `homepage.featuredProjectSlugs` → `projects` + `media` | Editorial monograph spread: 1 lead full-width `21:9` plate (`p.size === "wide"` or index `0`), followed by paired `16:9` plates in a 2-column grid linking to `/projects/:slug` and `/projects`. |
| **02** | **Research & Exploration** | `bg-greige` / `dark:bg-dark-surface` | `research` (`featured` or top 3 published) + `media` | Architectural journal spread: lead imagery plate on left (`4/12`) paired with numbered `( 01 )..` research entries on right (`7/12`) showing discipline, date, read time, summary, and links to `/research/:slug`. |
| **03** | **Computational Practice** | `bg-concrete` / `dark:bg-dark-canvas` | `homepage.manifestoHeadline`, `manifestoBody`, `practice-concrete` asset | Studio philosophy and intersection of mineral tectonics, vegetal envelopes, and computational methods; links to `/studio`. |
| **04** | **Digital Tools (`MUNΛRQ Tools`)** | `bg-pure` / `dark:bg-dark-surface` | `homepage.featuredModuleSlugs` → `modules` | Editorial 3-column index of active ecosystem instruments (category, version, status, integration badge, description, launch link to `/tools/:slug`), plus a quiet hairline strip linking to `05 — Resources` (`/resources`). No embedded dashboard sliders. |
| **05** | **Closing Architectural Statement** | `bg-greige` / `dark:bg-dark-canvas` | `homepage.studioLocation` | Full-width typographic thesis (*"La arquitectura no es un objeto aislado. Es un sistema interconectado."*) bridging cleanly into the Onyx `Footer`. |

---

## 3. Navigation & Footer Contracts

- **Navbar (`src/core/layout/Navbar.tsx`):** Fixed `h-16` 3-zone layout:
  1. Left: `MUNΛRQ` wordmark (`/`).
  2. Center: Up to 5 visible items from `cms.navigation` sorted by `order` (`Studio`, `Projects`, `Research`, `Tools`, `Resources`).
  3. Right: `Contacto →` trigger + Light/Dark theme toggle (`useTheme`).
- **Footer (`src/core/layout/Footer.tsx`):** Always-dark Onyx (`#1A1A1A`) architectural base containing the `06 — Contacto` CTA band, 6-section platform index, ethos statement, `/admin` CMS console link, and studio metadata.

---

## 4. Imagery & Motion Contract

- All editorial photography renders at `grayscale(1)` at rest and transitions smoothly (`600ms cubic-bezier(0.16, 1, 0.3, 1)`) to full color with subtle `scale(1.03)` on hover.
- Tapia `+` registration marks and `Space Mono` coordinate plates sit cleanly on image corners (`pointer-events-none`).
- Respects `prefers-reduced-motion: reduce` globally in `src/index.css`.

---

## 5. Responsive Breakpoints

- **Mobile (`< 768px`):** Single-column editorial stack, `px-6`, `16:9` / `4:3` image proportions, collapsible mobile nav drawer.
- **Tablet & Desktop (`>= 768px`):** 12-column grid (`md:grid-cols-12`), `px-12`, asymmetric 4/7 and 5/6 editorial spreads, 2-column secondary project folio, 3-column tools index.

---

## 6. Component Props & Frozen CMS Contract

```ts
// Preserved component boundary
export function HomePage({ onOpenContact }: { onOpenContact: () => void }): JSX.Element
```

Reads exclusively from `useCms()` (`CmsBootstrapPayload`):
- `cms.homepage`: hero copy, featured project/module slugs, manifesto copy, studio location/email.
- `cms.projects`, `cms.research`, `cms.modules`, `cms.resources`, `cms.media`.
