# MUNΛRQ — Projects Editorial Specification (`WEBSITE_EXPERIENCE V2.0.2`)

**Scope:** Presentation, architectural narrative, drawing system, and media discipline for `/projects` and `/projects/:slug` (`src/website/ProjectsPage.tsx`, `src/core/architecture/ProjectDrawings.tsx`, `src/core/architecture/formatters.ts`, `src/components/ProjectBlueprintModal.tsx`).  
**Constraint:** **Zero** changes to PostgreSQL tables, `/api/*` endpoints, or `ProjectItem` TypeScript contracts.

---

## 1. Visual & Editorial Standards Carried from V2.0.1

- **Default Interface Language:** Consistent Spanish across navigation, section labels, filters, metadata, and CTAs (`ESTUDIO · PROYECTOS · INVESTIGACIÓN · HERRAMIENTAS · RECURSOS · CONTACTO`).
- **Tonal Photography Preservation:** Avoid crushing shadow detail; render plates over neutral concrete/greige backing (`brightness-[0.98] contrast-[1.03]`) with full-color hover transition.
- **Standardized SI & Carbon Notation:**
  - Surface area in `m²`, spans/heights in `m`, elevation datums in `m s. n. m.`, carbon metrics in `CO₂e`.
  - Every quantitative sustainability indicator displays an explicit **methodological baseline disclosure** distinguishing preliminary A1–A3 LCA estimates (EN 15804) from post-occupancy measurements.

---

## 2. Projects Index (`/projects`)

1. **Header & Typology Filter:** `02 — Proyectos` kicker, monumental `Cormorant` title, tabular project counter, and typology filter buttons (`Todos` + dynamic categories from `cms.projects`).
2. **Lead Architectural Monograph:** First matching project rendered as a full-width `21:9` plate with Tapia `+` registration marks, coordinate tag, standardized elevation (`m s. n. m.`), and 12-column title/narrative split.
3. **Secondary Folio Spread:** Subsequent projects rendered in an asymmetric 2-column architectural layout (`16:10` plates) with structural system, area, and concise summary.

---

## 3. Project Detail (`/projects/:slug`) — Repeatable Narrative Structure

1. **Identification & Context Header:** Index `( 01 )`, typology, location, year, published status badge (`Obra publicada`), monumental `Cormorant` title, and geographic coordinates + datum (`m s. n. m.`).
2. **Hero Plate (`21:9`) with Caption & Attribution:** Uses `resolveMediaSrc(project.imageKey, cms.media)` alongside `MediaAssetItem.altText` as the architectural caption.
3. **Context, Concept & Dimensional Matrix:**
   - 12-column spread: Architectural concept (`description`), tectonic & environmental system (`system`), and 6-cell dimensional grid (`Superficie`, `Claro principal`, `Crujía`, `Altura libre`, `Niveles`, `Cota`).
4. **In-Page Architectural Drawing System (`src/core/architecture/ProjectDrawings.tsx`):**
   - Tabbed vector drawings embedded directly inside the project dossier:
     - `01 · Planta E 1:200` (`PlanBlueprintSVG`)
     - `02 · Corte Esquemático` (`SectionElevationSVG`)
     - `03 · Diagrama Axonométrico` (`AxonometricDiagramSVG`)
   - Plus direct trigger to open the printable full-sheet `ProjectBlueprintModal` (`#project-${slug}`).
5. **Materiality & Environmental Strategy:**
   - Material specification table (`Material`, `Origen`, `Función`, `Factor CO₂e`) paired with the **Nota metodológica** box explaining the A1–A3 baseline comparison.
6. **Curated Media Plates & Adjacent Folio Navigation:**
   - Displays matching project media plates from `cms.media` (`16:9` / `4:3` controlled frames with captions) and `Proyecto anterior / siguiente` navigation + inquiry CTA.

---

## 4. Documented Future Schema Extensions (Deferred — Frozen Schema Preserved)

The current frozen `projects` table (`src/db/schema.ts`) supports single `imageKey` and structured `materialsJson`. When a future **Core V3** schema migration is authorized, the following optional fields are recommended:
- `galleryKeys: jsonb` — Ordered array of media keys (`aspectRatio`, `caption`, `credit`) per project.
- `drawingUrls: jsonb` — External CAD/PDF/SVG elevation & section plate URLs.
- `creditsJson: jsonb` — Collaborators, structural engineer, bioclimatic consultant, photography credit.
- `statusLabel: text` — Architectural phase (`Obra construida`, `En obra`, `Concurso`, `Investigación`).
- `environmentalStrategy: text` & `carbonBaseline: text` — Dedicated narrative and numeric baseline fields.
