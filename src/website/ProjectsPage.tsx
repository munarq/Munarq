import { useMemo, useState } from "react";
import { useCms } from "@/cms/CmsContext";
import { resolveMediaSrc } from "@/core/media/assetMap";
import { Link, useRouter } from "@/core/routing/Router";
import { Reveal } from "@/components/Reveal";
import {
  AxonometricDiagramSVG,
  PlanBlueprintSVG,
  SectionElevationSVG,
} from "@/core/architecture/ProjectDrawings";
import {
  formatCarbonNotation,
  formatDatumNotation,
  formatSpanNotation,
  getCarbonMethodologyNote,
} from "@/core/architecture/formatters";
import { ArrowLeft, ArrowRight, ArrowUpRight, Compass, Layers } from "lucide-react";

type DrawingTab = "plan" | "section" | "axonometric";

export function ProjectsPage({ onOpenContact }: { onOpenContact: () => void }) {
  const { segments } = useRouter();
  const activeSlug = segments[1];

  if (activeSlug) {
    return <ProjectDetailView slug={activeSlug} onOpenContact={onOpenContact} />;
  }

  return <ProjectsCatalogView />;
}

function ProjectsCatalogView() {
  const { cms } = useCms();
  const [selectedType, setSelectedType] = useState<string>("ALL");

  const types = useMemo(() => {
    const set = new Set(cms.projects.map((p) => p.type));
    return ["ALL", ...Array.from(set)];
  }, [cms.projects]);

  const filtered = useMemo(() => {
    if (selectedType === "ALL") return cms.projects;
    return cms.projects.filter((p) => p.type === selectedType);
  }, [cms.projects, selectedType]);

  const leadProject = filtered[0];
  const secondaryProjects = filtered.slice(1);

  return (
    <div className="pt-24 md:pt-32 pb-28 bg-concrete dark:bg-dark-canvas">
      <div className="max-w-[1600px] mx-auto px-6 md:px-12">
        <header className="border-b border-onyx/20 dark:border-concrete/20 pb-10 mb-16">
          <div className="w-12 h-1 bg-moss dark:bg-moss-bright mb-4" aria-hidden />
          <p className="font-ui font-semibold text-[10px] tracking-editorial uppercase text-moss dark:text-moss-bright mb-4">
            02 — Proyectos · Archivo de Obras & Pabellones
          </p>
          <div className="grid md:grid-cols-12 gap-8 items-end">
            <div className="md:col-span-7 flex flex-col sm:flex-row sm:items-baseline gap-4 sm:gap-8">
              <span className="font-mono text-xs tracking-[0.2em] text-moss dark:text-moss-bright tabular-nums">
                ( {filtered.length.toString().padStart(2, "0")} )
              </span>
              <h1 className="font-serif italic font-light text-5xl md:text-7xl lg:text-8xl text-onyx dark:text-concrete leading-[0.92]">
                Obra construida
              </h1>
            </div>
            <div className="md:col-span-5 flex flex-wrap md:justify-end gap-2">
              {types.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setSelectedType(t)}
                  className={`px-3.5 py-2 font-ui font-semibold text-[10px] tracking-editorial uppercase border transition-colors cursor-pointer whitespace-nowrap ${
                    selectedType === t
                      ? "bg-onyx text-concrete border-onyx dark:bg-moss dark:border-moss"
                      : "border-onyx/20 dark:border-concrete/20 text-carbon dark:text-concrete/70 hover:border-moss"
                  }`}
                >
                  {t === "ALL" ? "Todos" : t}
                </button>
              ))}
            </div>
          </div>
        </header>

        {!leadProject ? (
          <div className="border border-onyx/20 dark:border-concrete/20 p-12 text-center font-mono text-xs uppercase text-carbon dark:text-concrete/60">
            No hay proyectos registrados bajo esta categoría.
          </div>
        ) : (
          <>
            {/* Lead Monograph Plate */}
            <Reveal>
              <article className="group border-b border-onyx/20 dark:border-concrete/20 pb-16 md:pb-24 mb-16 md:mb-24">
                <Link to={`/projects/${leadProject.slug}`} className="block focus-visible:outline-none">
                  <div className="flex flex-wrap items-baseline justify-between gap-4 mb-5 font-mono text-xs tabular-nums">
                    <div className="flex items-center gap-3">
                      <span className="text-moss dark:text-moss-bright font-medium">( {leadProject.index} )</span>
                      <span className="text-carbon/40 dark:text-concrete/30" aria-hidden>·</span>
                      <span className="font-ui font-semibold uppercase tracking-[0.16em] text-onyx dark:text-concrete">
                        {leadProject.type}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-[10px] uppercase text-carbon dark:text-concrete/60">
                      <span>{leadProject.location}</span>
                      <span aria-hidden>·</span>
                      <span>{leadProject.year}</span>
                      <span className="text-moss dark:text-moss-bright font-ui font-semibold inline-flex items-center gap-1">
                        Abrir Pliego <ArrowUpRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>

                  <div className="relative overflow-hidden border border-onyx/20 dark:border-concrete/20 bg-greige dark:bg-dark-surface aspect-[21/9] min-h-[260px]">
                    <div className="absolute top-3 left-3 text-concrete/80 font-mono text-[10px] z-10 pointer-events-none select-none" aria-hidden>+</div>
                    <div className="absolute top-3 right-3 text-concrete/80 font-mono text-[10px] z-10 pointer-events-none select-none" aria-hidden>+</div>
                    <div className="absolute bottom-3 left-3 text-concrete/80 font-mono text-[10px] z-10 pointer-events-none select-none" aria-hidden>+</div>
                    <div className="absolute bottom-3 right-3 text-concrete/80 font-mono text-[10px] z-10 pointer-events-none select-none" aria-hidden>+</div>
                    {resolveMediaSrc(leadProject.imageKey, cms.media) && (
                      <img
                        src={resolveMediaSrc(leadProject.imageKey, cms.media) ?? undefined}
                        alt={`MUNΛRQ — ${leadProject.title}`}
                        loading="eager"
                        decoding="async"
                        className="w-full h-full object-cover brightness-[0.98] contrast-[1.03]"
                      />
                    )}
                    <div className="absolute bottom-3 right-8 z-10 hidden sm:block bg-onyx/80 px-3 py-1 border border-concrete/20 font-mono text-[9px] text-concrete tracking-widest uppercase tabular-nums">
                      {leadProject.coords}
                    </div>
                  </div>

                  <div className="mt-8 grid md:grid-cols-12 gap-6 items-start">
                    <div className="md:col-span-5">
                      <h2 className="font-serif italic font-light text-4xl md:text-6xl text-onyx dark:text-concrete group-hover:text-moss dark:group-hover:text-moss-bright transition-colors leading-[0.96]">
                        {leadProject.title}
                      </h2>
                      <p className="mt-3 font-mono text-[10px] tracking-[0.14em] uppercase text-carbon dark:text-concrete/60 tabular-nums">
                        {leadProject.area} · {formatDatumNotation(leadProject.datum)}
                      </p>
                      <p className="mt-1 font-mono text-[10px] tracking-[0.12em] uppercase text-moss dark:text-moss-bright tabular-nums">
                        {formatCarbonNotation(leadProject.carbonMetric)}
                      </p>
                    </div>
                    <div className="md:col-span-7">
                      <p className="font-sans text-sm md:text-base leading-relaxed text-carbon dark:text-concrete/80 max-w-prose">
                        {leadProject.description}
                      </p>
                      <p className="mt-4 font-mono text-[10px] uppercase text-carbon dark:text-concrete/55">
                        Sistema: {leadProject.system}
                      </p>
                    </div>
                  </div>
                </Link>
              </article>
            </Reveal>

            {/* Secondary Two-Column Monograph Spread */}
            {secondaryProjects.length > 0 && (
              <div className="grid md:grid-cols-2 gap-12 lg:gap-16">
                {secondaryProjects.map((p) => {
                  const imgSrc = resolveMediaSrc(p.imageKey, cms.media);
                  return (
                    <Reveal key={p.slug}>
                      <article className="group border-b border-onyx/15 dark:border-concrete/15 pb-12">
                        <Link to={`/projects/${p.slug}`} className="block focus-visible:outline-none">
                          <div className="flex flex-wrap items-baseline justify-between gap-4 mb-4 font-mono text-[10px] tracking-[0.18em] uppercase text-carbon dark:text-concrete/60 tabular-nums">
                            <span className="text-moss dark:text-moss-bright font-semibold">
                              ( {p.index} ) · {p.type}
                            </span>
                            <span>{p.location} · {p.year}</span>
                          </div>

                          <div className="relative overflow-hidden border border-onyx/20 dark:border-concrete/20 bg-greige dark:bg-dark-surface aspect-[16/10]">
                            <div className="absolute top-3 left-3 text-concrete/80 font-mono text-[10px] z-10 pointer-events-none select-none" aria-hidden>+</div>
                            <div className="absolute bottom-3 right-3 text-concrete/80 font-mono text-[10px] z-10 pointer-events-none select-none" aria-hidden>+</div>
                            {imgSrc && (
                              <img
                                src={imgSrc}
                                alt={`MUNΛRQ — ${p.title}`}
                                loading="lazy"
                                decoding="async"
                                className="w-full h-full object-cover brightness-[0.98] contrast-[1.03]"
                              />
                            )}
                          </div>

                          <div className="mt-6 flex items-baseline justify-between gap-4">
                            <h2 className="font-serif italic font-light text-3xl md:text-4xl text-onyx dark:text-concrete group-hover:text-moss dark:group-hover:text-moss-bright transition-colors">
                              {p.title}
                            </h2>
                            <span className="font-ui font-semibold text-[10px] tracking-editorial uppercase text-moss dark:text-moss-bright inline-flex items-center gap-1 shrink-0">
                              Pliego <ArrowUpRight className="w-3.5 h-3.5" />
                            </span>
                          </div>

                          <p className="mt-3 font-sans text-sm leading-relaxed text-carbon dark:text-concrete/75">
                            {p.description}
                          </p>

                          <div className="mt-4 pt-3 border-t border-onyx/10 dark:border-concrete/10 flex flex-wrap justify-between gap-2 font-mono text-[10px] uppercase text-carbon dark:text-concrete/55 tabular-nums">
                            <span>{p.area} · {formatDatumNotation(p.datum)}</span>
                            <span className="text-moss dark:text-moss-bright">
                              {formatCarbonNotation(p.carbonMetric)}
                            </span>
                          </div>
                        </Link>
                      </article>
                    </Reveal>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function ProjectDetailView({
  slug,
  onOpenContact,
}: {
  slug: string;
  onOpenContact: () => void;
}) {
  const { cms } = useCms();
  const [drawingTab, setDrawingTab] = useState<DrawingTab>("plan");

  const projectIndex = cms.projects.findIndex((p) => p.slug === slug);
  const project = projectIndex >= 0 ? cms.projects[projectIndex] : undefined;

  if (!project) {
    return (
      <div className="pt-32 pb-24 max-w-[1600px] mx-auto px-6 md:px-12">
        <Link
          to="/projects"
          className="inline-flex items-center gap-2 font-ui text-xs tracking-editorial uppercase text-moss dark:text-moss-bright mb-8"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Volver a Proyectos
        </Link>
        <p className="font-serif text-3xl text-onyx dark:text-concrete">
          Proyecto no encontrado en el archivo.
        </p>
      </div>
    );
  }

  const prevProject =
    projectIndex > 0 ? cms.projects[projectIndex - 1] : null;
  const nextProject =
    projectIndex < cms.projects.length - 1 ? cms.projects[projectIndex + 1] : null;

  const imgSrc = resolveMediaSrc(project.imageKey, cms.media);
  const primaryMediaMeta = cms.media.find((m) => m.key === project.imageKey);

  // Curated supporting visual plates from media registry (without modifying frozen schema)
  const supportingPlates = cms.media.filter(
    (m) =>
      m.key !== project.imageKey &&
      (m.category === "projects" || m.category === "materials")
  ).slice(0, 2);

  const normalizedDatum = formatDatumNotation(project.datum);
  const normalizedSpan = formatSpanNotation(project.span);
  const normalizedCarbon = formatCarbonNotation(project.carbonMetric);
  const carbonMethodNote = getCarbonMethodologyNote(project.carbonMetric);

  return (
    <div className="pt-24 md:pt-32 pb-28 bg-concrete dark:bg-dark-canvas">
      <div className="max-w-[1600px] mx-auto px-6 md:px-12">
        <Link
          to="/projects"
          className="inline-flex items-center gap-2 font-ui font-semibold text-[10px] tracking-editorial uppercase text-moss dark:text-moss-bright mb-8 hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> 02 · Archivo de Proyectos
        </Link>

        {/* 1. Identification & Context Header */}
        <header className="border-b border-onyx/20 dark:border-concrete/20 pb-10 mb-12">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4 font-mono text-xs uppercase text-carbon dark:text-concrete/60 tabular-nums">
            <span>
              ( {project.index} ) · {project.type} · {project.location} · {project.year}
            </span>
            <span className="px-2.5 py-1 border border-onyx/20 dark:border-concrete/20 text-[10px] text-moss dark:text-moss-bright">
              Estado: {project.status === "PUBLISHED" ? "Archivo Publicado" : project.status}
            </span>
          </div>
          <h1 className="font-serif italic font-light text-5xl sm:text-7xl lg:text-8xl text-onyx dark:text-concrete leading-[0.92]">
            {project.title}
          </h1>
          <div className="mt-6 flex flex-wrap gap-x-8 gap-y-2 font-mono text-[11px] uppercase text-carbon dark:text-concrete/65 tabular-nums">
            <span>{project.coords}</span>
            <span>{normalizedDatum}</span>
            <span>{project.area}</span>
          </div>
        </header>

        {/* 2. Hero Architectural Plate + Caption */}
        {imgSrc && (
          <figure className="mb-16">
            <div className="relative border border-onyx/20 dark:border-concrete/20 bg-greige dark:bg-dark-surface aspect-[21/9] min-h-[260px] overflow-hidden">
              <div className="absolute top-3 left-3 text-concrete/80 font-mono text-[10px] z-10 pointer-events-none select-none" aria-hidden>+</div>
              <div className="absolute top-3 right-3 text-concrete/80 font-mono text-[10px] z-10 pointer-events-none select-none" aria-hidden>+</div>
              <div className="absolute bottom-3 left-3 text-concrete/80 font-mono text-[10px] z-10 pointer-events-none select-none" aria-hidden>+</div>
              <div className="absolute bottom-3 right-3 text-concrete/80 font-mono text-[10px] z-10 pointer-events-none select-none" aria-hidden>+</div>
              <img
                src={imgSrc}
                alt={primaryMediaMeta?.altText || project.title}
                loading="eager"
                decoding="async"
                className="w-full h-full object-cover brightness-[0.98] contrast-[1.03]"
              />
            </div>
            <figcaption className="mt-3 flex flex-wrap justify-between gap-4 font-mono text-[10px] uppercase text-carbon dark:text-concrete/55">
              <span>
                Lámina 01 · {primaryMediaMeta?.altText || `${project.title} — ${project.location}`}
              </span>
              <span>Archivo Fotográfico MUNΛRQ · {project.year}</span>
            </figcaption>
          </figure>
        )}

        {/* 3. Concept, Context & Dimensional Matrix */}
        <section className="grid md:grid-cols-12 gap-12 border-b border-onyx/20 dark:border-concrete/20 pb-16 mb-16">
          <div className="md:col-span-6 space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-6 h-1 bg-moss dark:bg-moss-bright" aria-hidden />
              <p className="font-ui font-semibold text-[10px] tracking-editorial uppercase text-moss dark:text-moss-bright">
                01 · Concepto, Emplazamiento & Estrategia
              </p>
            </div>
            <p className="font-sans text-base md:text-lg leading-relaxed text-onyx/90 dark:text-concrete/85">
              {project.description}
            </p>
            <div className="border-t border-onyx/15 dark:border-concrete/15 pt-5">
              <p className="font-ui text-[10px] tracking-[0.16em] uppercase text-carbon dark:text-concrete/55 mb-2">
                Sistema Constructivo & Ambiental
              </p>
              <p className="font-sans text-sm leading-relaxed text-onyx dark:text-concrete">
                {project.system}
              </p>
            </div>
          </div>

          <div className="md:col-span-6">
            <p className="font-ui font-semibold text-[10px] tracking-editorial uppercase text-moss dark:text-moss-bright mb-4">
              02 · Parámetros Dimensionales & Cota
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-px bg-onyx/15 dark:bg-concrete/15 border border-onyx/15 dark:border-concrete/15 tabular-nums">
              {[
                { label: "Superficie", value: project.area },
                { label: "Claro / Luz", value: normalizedSpan },
                { label: "Crujía", value: project.crujia },
                { label: "Altura libre", value: project.height },
                { label: "Niveles", value: project.levels },
                { label: "Cota de referencia", value: normalizedDatum },
              ].map((m) => (
                <div key={m.label} className="bg-pure dark:bg-dark-surface p-4">
                  <p className="font-ui text-[9px] tracking-[0.16em] uppercase text-carbon dark:text-concrete/55">
                    {m.label}
                  </p>
                  <p className="font-mono text-xs md:text-sm text-onyx dark:text-concrete mt-1.5">
                    {m.value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 4. Architectural Drawing System (Plan, Section, Axonometric) */}
        <section className="border-b border-onyx/20 dark:border-concrete/20 pb-16 mb-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <Compass className="w-4 h-4 text-moss dark:text-moss-bright" />
                <p className="font-ui font-semibold text-[10px] tracking-editorial uppercase text-moss dark:text-moss-bright">
                  03 · Sistema Gráfico & Planimetría
                </p>
              </div>
              <h2 className="font-serif italic font-light text-3xl md:text-5xl text-onyx dark:text-concrete">
                Planta, corte y esquema tectónico
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                { id: "plan" as const, label: "Planta E 1:200" },
                { id: "section" as const, label: "Corte Esquemático" },
                { id: "axonometric" as const, label: "Axonometría" },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setDrawingTab(t.id)}
                  className={`px-4 py-2.5 font-ui font-semibold text-[10px] tracking-editorial uppercase border transition-colors cursor-pointer ${
                    drawingTab === t.id
                      ? "bg-onyx text-concrete border-onyx dark:bg-moss dark:border-moss"
                      : "border-onyx/20 dark:border-concrete/20 text-carbon dark:text-concrete/70 hover:border-moss"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid md:grid-cols-12 gap-8 items-start">
            <div className="md:col-span-8 border border-onyx/20 dark:border-concrete/20 bg-pure dark:bg-dark-surface p-4 md:p-6">
              {drawingTab === "plan" && (
                <PlanBlueprintSVG
                  project={{ ...project, span: normalizedSpan, datum: normalizedDatum }}
                  crujia={project.crujia}
                />
              )}
              {drawingTab === "section" && (
                <SectionElevationSVG
                  project={{ ...project, span: normalizedSpan, datum: normalizedDatum }}
                />
              )}
              {drawingTab === "axonometric" && (
                <AxonometricDiagramSVG
                  project={{ ...project, span: normalizedSpan, datum: normalizedDatum }}
                />
              )}
            </div>

            <div className="md:col-span-4 border border-onyx/20 dark:border-concrete/20 bg-greige/50 dark:bg-dark-surface p-6 space-y-5">
              <div className="flex items-center gap-2 font-mono text-[10px] uppercase text-moss dark:text-moss-bright">
                <Layers className="w-3.5 h-3.5" />
                <span>Lectura de lámina</span>
              </div>
              <p className="font-sans text-sm leading-relaxed text-carbon dark:text-concrete/75">
                {drawingTab === "plan" &&
                  `Organización estructural en crujías de ${project.crujia} sobre planta de ${project.area}. Orientación verificada al norte geográfico.`}
                {drawingTab === "section" &&
                  `Relación entre zócalo mineral, ${project.levels} niveles habitables de ${project.height} de altura libre y flujo de ventilación cruzada.`}
                {drawingTab === "axonometric" &&
                  `Despiece en tres estratos constructivos: cimentación en terreno, sistema portante (${project.system}) y envolvente bioclimática.`}
              </p>
              <dl className="border-t border-onyx/15 dark:border-concrete/15 pt-4 space-y-2 font-mono text-[11px] tabular-nums">
                <div className="flex justify-between">
                  <dt className="text-carbon dark:text-concrete/55">Referencia</dt>
                  <dd className="text-onyx dark:text-concrete">MNQ-{project.index}-{project.year}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-carbon dark:text-concrete/55">Unidades</dt>
                  <dd className="text-onyx dark:text-concrete">SI (m, m²)</dd>
                </div>
              </dl>
              <a
                href={`#project-${project.slug}`}
                className="block w-full text-center py-3 border border-onyx/25 dark:border-concrete/25 font-ui font-semibold text-[10px] tracking-editorial uppercase text-onyx dark:text-concrete hover:border-moss hover:text-moss dark:hover:text-moss-bright transition-colors"
              >
                Abrir Pliego Vectorial ↗
              </a>
            </div>
          </div>
        </section>

        {/* 5. Materiality & Environmental Strategy */}
        <section className="grid md:grid-cols-12 gap-10 border-b border-onyx/20 dark:border-concrete/20 pb-16 mb-16">
          <div className="md:col-span-7 border border-onyx/20 dark:border-concrete/20 bg-pure dark:bg-dark-surface p-6 md:p-8">
            <p className="font-ui font-semibold text-[10px] tracking-editorial uppercase text-moss dark:text-moss-bright mb-4">
              04 · Paleta Material & Balance de Carbono
            </p>
            <div className="divide-y divide-onyx/10 dark:divide-concrete/10">
              {project.materials.map((mat) => (
                <div
                  key={mat.name}
                  className="py-4 flex items-start justify-between gap-4"
                >
                  <div>
                    <p className="font-sans text-sm font-medium text-onyx dark:text-concrete">
                      {mat.name}
                    </p>
                    <p className="font-sans text-xs text-carbon dark:text-concrete/65 mt-0.5">
                      {mat.origin} · {mat.role}
                    </p>
                  </div>
                  {mat.co2 && (
                    <span className="font-mono text-xs text-moss dark:text-moss-bright shrink-0 tabular-nums">
                      {mat.co2}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="md:col-span-5 flex flex-col justify-between border border-onyx/20 dark:border-concrete/20 bg-greige/45 dark:bg-dark-surface p-6 md:p-8 space-y-6">
            <div>
              <p className="font-ui font-semibold text-[10px] tracking-editorial uppercase text-moss dark:text-moss-bright mb-3">
                Desempeño Ambiental & Metodología
              </p>
              <p className="font-serif italic text-2xl md:text-3xl text-onyx dark:text-concrete">
                {normalizedCarbon}
              </p>
              <p className="mt-4 font-sans text-xs md:text-sm leading-relaxed text-carbon dark:text-concrete/75">
                {carbonMethodNote}
              </p>
            </div>

            <div className="border-t border-onyx/15 dark:border-concrete/15 pt-5 space-y-3">
              <p className="font-ui text-[10px] tracking-[0.16em] uppercase text-carbon dark:text-concrete/55">
                Créditos & Ficha de Obra
              </p>
              <p className="font-mono text-[11px] text-onyx dark:text-concrete">
                Diseño & Dirección: MUNΛRQ Studio · {project.location}
              </p>
              <button
                type="button"
                onClick={onOpenContact}
                className="w-full py-3.5 bg-onyx text-concrete dark:bg-moss dark:text-concrete font-ui font-semibold text-[10px] tracking-editorial uppercase cursor-pointer hover:bg-moss dark:hover:bg-moss-bright transition-colors"
              >
                Consultar Proyecto Similar →
              </button>
            </div>
          </div>
        </section>

        {/* 6. Supporting Media Plates */}
        {supportingPlates.length > 0 && (
          <section className="mb-16">
            <p className="font-ui font-semibold text-[10px] tracking-editorial uppercase text-moss dark:text-moss-bright mb-6">
              05 · Registro Material & Láminas Complementarias
            </p>
            <div className="grid md:grid-cols-2 gap-8">
              {supportingPlates.map((plate, i) => (
                <figure key={plate.key} className="group">
                  <div className="border border-onyx/20 dark:border-concrete/20 bg-greige dark:bg-dark-surface aspect-[16/10] overflow-hidden">
                    <img
                      src={resolveMediaSrc(plate.key, cms.media) ?? undefined}
                      alt={plate.altText}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover brightness-[0.98] contrast-[1.03]"
                    />
                  </div>
                  <figcaption className="mt-3 flex justify-between gap-4 font-mono text-[10px] uppercase text-carbon dark:text-concrete/55">
                    <span>Lámina 0{i + 2} · {plate.title}</span>
                    <span>{plate.aspectRatio}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

        {/* Adjacent Folio Navigation */}
        <nav
          aria-label="Navegación entre proyectos"
          className="border-t border-onyx/20 dark:border-concrete/20 pt-10 flex flex-col sm:flex-row justify-between gap-6"
        >
          {prevProject ? (
            <Link
              to={`/projects/${prevProject.slug}`}
              className="group inline-flex items-center gap-3 text-left"
            >
              <ArrowLeft className="w-4 h-4 text-moss dark:text-moss-bright" />
              <div>
                <span className="font-mono text-[10px] uppercase text-carbon dark:text-concrete/55 block">
                  Proyecto anterior
                </span>
                <span className="font-serif italic text-2xl text-onyx dark:text-concrete group-hover:text-moss dark:group-hover:text-moss-bright transition-colors">
                  {prevProject.title}
                </span>
              </div>
            </Link>
          ) : (
            <div />
          )}

          {nextProject && (
            <Link
              to={`/projects/${nextProject.slug}`}
              className="group inline-flex items-center gap-3 text-right sm:ml-auto"
            >
              <div>
                <span className="font-mono text-[10px] uppercase text-carbon dark:text-concrete/55 block">
                  Siguiente proyecto
                </span>
                <span className="font-serif italic text-2xl text-onyx dark:text-concrete group-hover:text-moss dark:group-hover:text-moss-bright transition-colors">
                  {nextProject.title}
                </span>
              </div>
              <ArrowRight className="w-4 h-4 text-moss dark:text-moss-bright" />
            </Link>
          )}
        </nav>
      </div>
    </div>
  );
}
