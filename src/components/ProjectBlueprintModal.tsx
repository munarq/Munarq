import { useEffect } from "react";
import { useCms } from "@/cms/CmsContext";
import { resolveMediaSrc } from "@/core/media/assetMap";
import { PlanBlueprintSVG } from "@/core/architecture/ProjectDrawings";
import {
  formatCarbonNotation,
  formatDatumNotation,
  getCarbonMethodologyNote,
} from "@/core/architecture/formatters";

// ─── Tipos ─────────────────────────────────────────────────────────────
export interface BlueprintProject {
  slug: string;
  index: string;
  title: string;
  location: string;
  year: string;
  type: string;
  area: string;
  coords: string;
  image: string;
  description?: string;
  system?: string;
  carbonMetric?: string;
  span?: string;
  code?: string;
  line?: string;
  client?: string;
  crujia?: string;
  height?: string;
  levels?: string;
  materials?: Array<{
    name: string;
    spec?: string;
    origin?: string;
    role?: string;
    co2?: string;
  }>;
}

interface Props {
  project?: BlueprintProject | null;
  projectSlug?: string | null;
  onClose: () => void;
}

// ─── Fallbacks (si el proyecto no trae los campos) ─────────────────────
function fallbackMaterials(type: string) {
  const map: Record<string, Array<{ name: string; spec: string; co2: string }>> = {
    "Vivienda unifamiliar": [
      { name: "Hormigón puzolánico", spec: "Encofrado visto, árido local, pH 8.4", co2: "+180 kg/m³" },
      { name: "Madera CLT FSC", spec: "Pino acetilado, uniones ocultas, clase C24", co2: "−450 kg/m³" },
      { name: "Piedra caliza local", spec: "Mampostería concertada, 40 cm, sin junta vista", co2: "+60 kg/m³" },
      { name: "Envolvente bioreceptiva", spec: "Sustrato mineral + halófitas nativas", co2: "−12 kg/m²" },
    ],
    "Pabellón cultural": [
      { name: "Acero S355", spec: "Perfilería vista, protección intumescente", co2: "+1,850 kg/m³" },
      { name: "Hormigón geopolimérico", spec: "Basalto, sin cemento Portland, curado en frío", co2: "+95 kg/m³" },
      { name: "Zinc-titanio prepatinado", spec: "Cubierta ventilada, junta alzada 25 mm", co2: "+720 kg/m³" },
      { name: "Vegetación autóctona", spec: "Manto de sedum, riego cero", co2: "−8 kg/m²" },
    ],
    "Equipamiento": [
      { name: "Madera CLT FSC", spec: "Pino acetilado, luces 6 m, sin pilares", co2: "−450 kg/m³" },
      { name: "Hormigón reciclado", spec: "Árido de demolición 60%, fck 30", co2: "+120 kg/m³" },
      { name: "Aislamiento corcho", spec: "Planchas 12 cm, sin puentes térmicos", co2: "−3 kg/m²" },
      { name: "Envolvente bioreceptiva", spec: "Sustrato mineral + líquenes", co2: "−12 kg/m²" },
    ],
  };
  return map[type] ?? map["Vivienda unifamiliar"];
}

// ─── Componente ────────────────────────────────────────────────────────
export function ProjectBlueprintModal({ project: propProject, projectSlug, onClose }: Props) {
  const { cms } = useCms();
  const cmsMatch = projectSlug
    ? cms.projects.find(
        (p) => p.slug === projectSlug || p.slug === projectSlug.replace(/^project-/, "")
      )
    : undefined;

  const project: BlueprintProject | null =
    propProject ??
    (cmsMatch
      ? {
          ...cmsMatch,
          image: resolveMediaSrc(cmsMatch.imageKey, cms.media) || "",
        }
      : null);

  // Lock scroll + esc para cerrar
  useEffect(() => {
    if (!project) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [project, onClose]);

  if (!project) return null;

  const rawMaterials = project.materials;
  const materials: Array<{ name: string; spec: string; co2: string }> =
    Array.isArray(rawMaterials) && rawMaterials.length > 0 && typeof rawMaterials[0].co2 === "string"
      ? rawMaterials.map((m) => ({
          name: m.name,
          spec: [m.role, m.origin].filter(Boolean).join(" · ") || m.spec || "Especificación técnica validada",
          co2: m.co2 ?? "+60 kg/m³",
        }))
      : Array.isArray(rawMaterials) && rawMaterials.length > 0
      ? rawMaterials.map((m, idx) => ({
          name: m.name,
          spec: [m.role, m.origin].filter(Boolean).join(" · ") || m.spec || "Especificación técnica validada",
          co2: m.co2 || (idx === 0 ? "+180 kg/m³" : idx === 1 ? "−450 kg/m³" : "+60 kg/m³"),
        }))
      : fallbackMaterials(project.type);

  const code = project.code ?? `MNQ-${project.index}-${project.year}`;
  const line = project.line ?? project.type;
  const crujia = project.crujia ?? "6.80 m";
  const height = project.height ?? "4.20 m";
  const levels = project.levels ?? "02";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="blueprint-title"
      className="fixed inset-0 z-[100] bg-onyx/75 dark:bg-black/85 backdrop-blur-sm flex items-start md:items-center justify-center p-4 md:p-8 overflow-y-auto"
      onClick={onClose}
    >
      <article
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-6xl bg-concrete dark:bg-dark-canvas border border-onyx/20 dark:border-concrete/20 my-8"
      >
        {/* ── Header bar ──────────────────────────────────────── */}
        <div className="flex items-center justify-between border-b border-onyx/20 dark:border-concrete/20 px-6 md:px-10 py-4">
          <div className="flex items-center gap-4">
            <div className="w-6 h-1 bg-moss dark:bg-moss-bright" aria-hidden />
            <span className="font-ui font-semibold text-[10px] tracking-editorial uppercase text-onyx dark:text-concrete">
              Pliego Técnico · {project.index}
            </span>
            <span className="hidden md:inline font-mono text-[10px] text-carbon dark:text-concrete/60 tabular-nums">
              {project.coords}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar pliego"
            className="font-ui font-semibold text-[10px] tracking-editorial uppercase text-carbon dark:text-concrete/60 hover:text-moss dark:hover:text-moss-bright transition-colors cursor-pointer py-1 px-2"
          >
            Cerrar ✕
          </button>
        </div>

        {/* ── Título Tapia ────────────────────────────────────── */}
        <header className="px-6 md:px-10 pt-10 md:pt-14 pb-8 md:pb-10 border-b border-onyx/20 dark:border-concrete/20">
          {/* Barra moss 4px */}
          <div className="w-16 h-1 bg-moss dark:bg-moss-bright mb-6" aria-hidden />

          {/* Título Barlow Light uppercase — Regla Tapia */}
          <h2
            id="blueprint-title"
            className="font-ui font-light text-4xl md:text-6xl tracking-[0.15em] uppercase text-onyx dark:text-concrete leading-none text-balance"
          >
            {project.title}
          </h2>

          {/* Subtítulo Barlow carbon */}
          <p className="mt-3 font-ui text-sm tracking-[0.12em] uppercase text-carbon dark:text-concrete/60">
            {line} — {project.location} · {project.year}
          </p>

          {/* Prosa Inter */}
          <p className="mt-6 max-w-2xl font-sans text-base leading-relaxed text-onyx/80 dark:text-concrete/75">
            {project.description
              ? project.description
              : `${project.type} emplazado en ${project.location}, ${project.area} de superficie construida. Estructura de ${levels} niveles con crujía de ${crujia} y altura libre de ${height}. Memoria constructiva verificada bajo EN 1995-1-1 y balance de carbono A1–A3 auditado.`}
          </p>
        </header>

        {/* ── Cuerpo: dos columnas ────────────────────────────── */}
        <div className="grid md:grid-cols-12">
          {/* Columna izquierda — Planta SVG + ficha */}
          <div className="md:col-span-7 px-6 md:px-10 py-10 border-b md:border-b-0 md:border-r border-onyx/20 dark:border-concrete/20">
            {/* Planta vectorial */}
            <div className="mb-3 flex items-center justify-between">
              <span className="font-ui font-semibold text-[10px] tracking-[0.18em] uppercase text-moss dark:text-moss-bright">
                Planta — E 1:200
              </span>
              <span className="font-mono text-[10px] text-carbon dark:text-concrete/60">
                N ↑
              </span>
            </div>

            <div className="border border-onyx/20 dark:border-concrete/20 bg-pure dark:bg-dark-surface">
              <PlanBlueprintSVG
                project={{
                  ...project,
                  datum: formatDatumNotation(project.coords),
                }}
                crujia={crujia}
              />
            </div>

            <p className="mt-3 font-mono text-[9px] tracking-[0.2em] uppercase text-carbon dark:text-concrete/50">
              Corte y planta esquemática · Cotas reales en metros
            </p>

            {/* Identificación — tabla Tapia */}
            <SectionLabel className="mt-8">Identificación</SectionLabel>
            <dl className="mt-4 space-y-0 tabular-nums">
              <Row label="Código" value={code} mono />
              <Row label="Línea" value={line} />
              <Row label="Cliente" value={project.client ?? "Privado"} />
              <Row label="Emplazamiento" value={project.location} />
              <Row label="Superficie" value={project.area} mono />
            </dl>

            {/* Estructura — tabla Tapia */}
            <SectionLabel className="mt-10">Estructura</SectionLabel>
            <dl className="mt-4 space-y-0 tabular-nums">
              <Row label="Sistema" value={project.system ?? "Estructura tectónica mixta"} />
              <Row label="Crujía" value={crujia} mono />
              <Row label="Altura libre" value={height} mono />
              <Row label="Niveles" value={levels} mono />
              <Row label="Coordenadas" value={project.coords} mono />
            </dl>
          </div>

          {/* Columna derecha — Materiales */}
          <div className="md:col-span-5 px-6 md:px-10 py-10">
            <SectionLabel>Matriz de materiales</SectionLabel>

            <table className="mt-4 w-full text-sm border-collapse tabular-nums">
              <thead>
                <tr className="border-b border-onyx/20 dark:border-concrete/20">
                  <th className="py-2 text-left font-ui text-[10px] tracking-editorial uppercase text-carbon dark:text-concrete/60 font-semibold">
                    Material
                  </th>
                  <th className="py-2 text-right font-ui text-[10px] tracking-editorial uppercase text-carbon dark:text-concrete/60 font-semibold">
                    CO₂
                  </th>
                </tr>
              </thead>
              <tbody>
                {materials.map((m, i) => (
                  <tr
                    key={m.name}
                    className={
                      i % 2 === 0
                        ? "bg-greige/50 dark:bg-dark-surface"
                        : ""
                    }
                  >
                    <td className="py-3 px-2 pr-3 align-top">
                      <div className="font-ui font-semibold text-[11px] tracking-[0.12em] uppercase text-onyx dark:text-concrete">
                        {m.name}
                      </div>
                      <div className="mt-1 font-sans text-xs leading-relaxed text-carbon dark:text-concrete/65">
                        {m.spec}
                      </div>
                    </td>
                    <td className="py-3 px-2 text-right align-top whitespace-nowrap">
                      <span className="font-mono font-semibold text-xs text-onyx dark:text-concrete">
                        {m.co2.split(" ")[0]}
                      </span>{" "}
                      <span className="font-ui text-[10px] text-carbon dark:text-concrete/60">
                        {m.co2.split(" ").slice(1).join(" ")}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <p className="mt-4 font-mono text-[9px] tracking-[0.18em] uppercase text-carbon dark:text-concrete/55">
              {project.carbonMetric
                ? `${formatCarbonNotation(project.carbonMetric)} · EN 15804`
                : "Balance A1–A3 · EN 15804"}
            </p>
            <p className="mt-2 font-sans text-[11px] leading-relaxed text-carbon dark:text-concrete/60">
              {getCarbonMethodologyNote(project.carbonMetric)}
            </p>

            {/* Acción */}
            <div className="mt-10 pt-6 border-t border-onyx/20 dark:border-concrete/20">
              <a
                href={`mailto:munarq.studio@gmail.com?subject=Consulta%20${encodeURIComponent(
                  project.title
                )}%20(${code})&body=Hola%20MUNΛRQ%2C%20me%20interesa%20el%20pliego%20${encodeURIComponent(
                  project.title
                )}.`}
                className="inline-flex items-center gap-2 px-5 py-3 bg-onyx text-concrete dark:bg-moss dark:text-concrete font-ui font-semibold text-[10px] tracking-editorial uppercase hover:bg-moss dark:hover:bg-moss-bright transition-colors"
              >
                Solicitar pliego completo →
              </a>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}

// ─── Subcomponentes ────────────────────────────────────────────────────

function SectionLabel({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`font-ui font-semibold text-[10px] tracking-[0.18em] uppercase text-moss dark:text-moss-bright pb-2 border-b border-onyx/20 dark:border-concrete/20 ${className}`}
    >
      {children}
    </div>
  );
}

function Row({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-2 border-b border-onyx/10 dark:border-concrete/10 last:border-b-0">
      <dt className="font-ui text-[11px] tracking-[0.12em] uppercase text-carbon dark:text-concrete/60 shrink-0">
        {label}
      </dt>
      <dd
        className={
          mono
            ? "font-mono text-xs text-onyx dark:text-concrete text-right"
            : "font-ui font-medium text-sm text-onyx dark:text-concrete text-right"
        }
      >
        {value}
      </dd>
    </div>
  );
}
