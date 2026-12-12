# MUNΛRQ
### Biocultural & Computational Architecture Platform

> *Mineral tectonics, vegetal envelopes.*  
> Plataforma digital modular y estudio de arquitectura eco-brutalista y biophilic. Diseñada en dos capas: **Core permanente** (identidad visual, enrutamiento, CMS, autenticación y base de datos) + **Ecosistema de módulos** (herramientas nativas, embebidas y externas administradas sin reescribir la web).

---

## 1. Arquitectura en Dos Capas

| Capa | Responsabilidad | Detalle |
|---|---|---|
| **Capa 01 — Core** | Infraestructura permanente | Sistema visual Brand Book 2.5 + Tapia, navegación en 6 secciones (`/studio`, `/projects`, `/research`, `/tools`, `/resources`, `/contact`), `/admin` CMS, Drizzle ORM + PostgreSQL y Firebase Auth. |
| **Capa 02 — Modules** | Ecosistema extensible | Registro `MunarqModule` con soporte híbrido: **`native`** (componentes React compilados), **`embedded`** (iframes aislados cross-origin) y **`external`** (apps y paquetes independientes). |

Consulta la especificación completa en [`MUNARQ_PLATFORM_ARCHITECTURE_v1.0.md`](MUNARQ_PLATFORM_ARCHITECTURE_v1.0.md).

---

## 2. Identidad Visual (Brand Book 2.5 + Tapia)

- **Paleta:** Concrete White (`#F5F5F5`), Onyx (`#1A1A1A`), Moss Green (`#61752D` / `#8ba83b`), Greige (`#E8E6DF`), Dark Canvas (`#121212`).
- **Geometría:** Bordes ortogonales (`0px border-radius`), sin sombras (`box-shadow: none`), retícula estructural con líneas perimetrales de `1px`.
- **Tipografía:** `Cormorant` (display editorial), `Barlow` (UI técnica), `Inter` (lectura), `Space Mono` (métricas, coordenadas y versiones).

---

## 3. Estructura del Repositorio

```text
munarq/
├── .github/workflows/ci.yml         # CI: npm ci + lint + test + build
├── public/                          # Favicon SVG, robots.txt y assets estáticos
├── src/
│   ├── cms/                         # CmsContext, cmsClient y datos semilla (seedDefaults)
│   ├── core/                        # Layout global (Navbar/Footer), Router SPA, tipos y media map
│   ├── db/                          # Esquema Drizzle PostgreSQL, pool pg y repositorio CRUD
│   ├── lib/                         # Firebase client/admin, API client y tests Vitest
│   ├── middleware/                  # Verificación de ID Tokens Firebase y lista ADMIN_EMAILS
│   ├── modules/                     # Calculadoras nativas + HybridModuleRunner (registry.tsx)
│   ├── website/                     # Páginas públicas (/studio, /projects, /research, /tools, /resources, /contact) + /admin
│   └── components/                  # Modales técnicos (Blueprint SVG 1:50, Project Brief)
├── server.ts                        # Servidor unificado Express + Vite middleware (:3000 dev / :8080 prod)
├── firebase-applet-config.json      # Configuración pública de Firebase Auth
├── MUNARQ_PLATFORM_ARCHITECTURE_v1.0.md
├── package.json
└── vite.config.ts
```

---

## 4. Stack Tecnológico

- **Frontend:** React 19, TypeScript, Tailwind CSS v4, Lucide Icons, Motion.
- **Backend:** Express 4, Node.js 20+, `tsx`, `esbuild`.
- **Base de Datos:** PostgreSQL (Cloud SQL) mediante `drizzle-orm` y `pg` (`8` tablas: `users`, `projects`, `research_articles`, `modules`, `resources`, `media_assets`, `site_settings`, `rfp_leads`).
- **Autenticación:** Firebase Authentication (`firebase` en cliente + `firebase-admin` en servidor) con verificación de correo y rol `admin` controlado por servidor.
- **IA Opcional:** `@google/genai` (`gemini-2.5-flash`) en `/api/analyze` con respaldo matemático determinista si no existe `GEMINI_API_KEY`.
- **Pruebas:** Vitest + Supertest (`26+` pruebas unitarias, de seguridad y de aceptación E2E).

---

## 5. Variables de Entorno Verificadas

Estas son las variables leídas directamente por el código fuente (plantilla en `.env.example`):

| Variable | Requerida | Propósito |
|---|---|---|
| `SQL_HOST`, `SQL_USER`, `SQL_PASSWORD`, `SQL_DB_NAME` | Sí (PostgreSQL) | Conexión a Cloud SQL PostgreSQL en ejecución |
| `SQL_ADMIN_USER`, `SQL_ADMIN_PASSWORD` | Migraciones | Push de esquema con `drizzle-kit` |
| `ADMIN_EMAILS` | Opcional | Lista separada por comas de correos Google autorizados para `/admin` |
| `GEMINI_API_KEY` | Opcional | Habilita análisis Gemini en `/api/analyze` |
| `RFP_WEBHOOK_URL` | Opcional | Reenvío secundario de leads de `/api/rfp` |
| `STRICT_MODE` | Opcional | Exige persistencia estricta (`"true"`) |
| `PORT` | Opcional | Puerto del servidor (`3000` dev / `8080` prod) |

Firebase Auth utiliza `firebase-applet-config.json` para el proyecto y cliente OAuth.

---

## 6. Instalación, Desarrollo y Pruebas

```bash
npm ci
cp .env.example .env
npm run dev      # Express + Vite middleware unificados en http://localhost:3000
```

| Comando | Descripción |
|---|---|
| `npm run lint` | Verificación estricta de tipos (`tsc --noEmit`) |
| `npm test` | Ejecuta la suite de pruebas (`vitest run`) |
| `npm run build` | Compila cliente en `dist/` y servidor en `dist/server.js` |
| `npm start` | Ejecuta el servidor en modo producción (`NODE_ENV=production`) |

---

## 7. API Principal

- **Públicas:** `GET /api/health`, `GET /api/cms/bootstrap`, `POST /api/rfp`, `POST /api/analyze`.
- **Administrativas (requieren Bearer Firebase ID Token + rol `admin`):**
  - `GET /api/admin/me`, `GET /api/admin/cms`
  - `PUT` / `DELETE` para `/api/admin/projects`, `/api/admin/research`, `/api/admin/modules`, `/api/admin/resources`, `/api/admin/media`
  - `PUT /api/admin/settings/:key` (`navigation` | `homepage`)
  - `PATCH /api/admin/leads/:referenceId`

---

## 8. Licencia

Código bajo [Licencia MIT](LICENSE). Fotografías, documentos técnicos y obras pertenecen a **MUNΛRQ Studio**.
