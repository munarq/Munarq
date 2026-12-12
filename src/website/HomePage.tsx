import { useCms } from "@/cms/CmsContext";
import { resolveMediaSrc } from "@/core/media/assetMap";
import { Link } from "@/core/routing/Router";
import { Reveal } from "@/components/Reveal";
import { StructuralBeamLab } from "@/modules/structural/StructuralBeamLab";
import { ArrowUpRight } from "lucide-react";

export function HomePage({ onOpenContact }: { onOpenContact: () => void }) {
  const { cms } = useCms();
  const { homepage, projects, modules, research, resources, media } = cms;

  const heroSrc = resolveMediaSrc(homepage.heroImageKey, media);
  const practiceImgSrc = resolveMediaSrc("practice-concrete", media);

  const featuredProjects =
    homepage.featuredProjectSlugs.length > 0
      ? projects.filter((p) => homepage.featuredProjectSlugs.includes(p.slug))
      : projects.filter((p) => p.featured);
  const displayProjects = featuredProjects.length > 0 ? featuredProjects : projects.slice(0, 3);

  const featuredModules =
    homepage.featuredModuleSlugs.length > 0
      ? modules.filter((m) => homepage.featuredModuleSlugs.includes(m.slug))
      : modules.slice(0, 3);
  const displayModules = featuredModules.length > 0 ? featuredModules : modules.slice(0, 3);

  return (
    <>
      {/* ── HERO MONUMENTAL ─────────────────────────────────────────────── */}
      <section
        id="top"
        className="relative min-h-screen flex items-end overflow-hidden bg-dark-canvas text-concrete select-none"
      >
        <div className="absolute inset-0 z-0">
          {heroSrc && (
            <img
              src={heroSrc}
              alt="MUNΛRQ Arquitectura Tectónica"
              aria-hidden
              fetchPriority="high"
              decoding="async"
              className="absolute inset-0 w-full h-full object-cover filter grayscale brightness-[0.55] contrast-[1.1] pointer-events-none"
            />
          )}
          <div
            className="absolute inset-0 bg-gradient-to-t from-dark-canvas via-dark-canvas/75 to-dark-canvas/40 pointer-events-none"
            aria-hidden
          />
        </div>

        {/* Retícula Tapia SVG */}
        <div className="absolute inset-0 z-[1] pointer-events-none opacity-25" aria-hidden>
          <svg className="w-full h-full text-concrete/40" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="hero-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="0.5" strokeOpacity="0.12" />
                <line x1="18" y1="20" x2="22" y2="20" stroke="currentColor" strokeWidth="0.5" strokeOpacity="0.3" />
                <line x1="20" y1="18" x2="20" y2="22" stroke="currentColor" strokeWidth="0.5" strokeOpacity="0.3" />
              </pattern>
              <pattern id="hero-major-grid" width="200" height="200" patternUnits="userSpaceOnUse">
                <rect width="200" height="200" fill="url(#hero-grid)" />
                <path d="M 200 0 L 0 0 0 200" fill="none" stroke="currentColor" strokeWidth="1" strokeOpacity="0.18" />
                <path d="M 194 200 L 206 200 M 200 194 L 200 206" stroke="#61752D" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#hero-major-grid)" />
          </svg>
        </div>

        <div className="relative z-10 w-full max-w-[1600px] mx-auto px-6 md:px-12 pb-14 md:pb-20 pt-32">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-8 h-1 bg-moss dark:bg-moss-bright" aria-hidden />
            <p className="font-mono text-[10px] tracking-editorial uppercase text-concrete/80 font-semibold">
              {homepage.heroKicker}
            </p>
          </div>

          <h1 className="font-serif font-light text-concrete leading-[0.88] text-[clamp(2.75rem,9.5vw,10.5rem)] text-balance tracking-tight">
            {homepage.heroTitlePrimary}{" "}
            <span className="italic font-light text-moss-bright">{homepage.heroTitleAccent}</span>,
            <br />
            {homepage.heroTitleSuffix}
          </h1>

          <div className="mt-14 grid grid-cols-1 md:grid-cols-12 gap-8 border-t border-concrete/20 pt-8 items-start">
            <div className="md:col-span-5 font-sans text-concrete/85 text-sm leading-relaxed max-w-prose">
              <p>{homepage.heroDescription}</p>
            </div>

            <div className="md:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-6 pt-2 md:pt-0 font-ui text-xs border-t md:border-t-0 border-concrete/10">
              <div>
                <span className="font-ui text-[10px] tracking-[0.14em] uppercase text-concrete/50 block mb-1">
                  Sede & Emplazamiento
                </span>
                <p className="font-mono text-[11px] text-concrete font-medium uppercase">
                  {homepage.studioLocation}
                </p>
                <p className="text-[10px] text-concrete/70 font-sans mt-0.5">
                  Valles Centrales & Meseta
                </p>
              </div>

              <div>
                <span className="font-ui text-[10px] tracking-[0.14em] uppercase text-concrete/50 block mb-1">
                  Ecosistema Modular
                </span>
                <Link
                  to="/tools"
                  className="font-mono text-[11px] text-concrete hover:text-moss-bright transition-colors font-medium uppercase inline-flex items-center gap-1"
                >
                  {modules.length} Módulos Activos →
                </Link>
                <p className="text-[10px] text-moss-bright font-sans mt-0.5">
                  EN 1995 · NOM-020 · BIM
                </p>
              </div>

              <div>
                <span className="font-ui text-[10px] tracking-[0.14em] uppercase text-concrete/50 block mb-1">
                  Contacto & Conversación
                </span>
                <button
                  type="button"
                  onClick={onOpenContact}
                  className="font-ui text-[11px] text-concrete hover:text-moss-bright transition-colors uppercase font-medium flex items-center gap-1 cursor-pointer"
                >
                  Iniciar Conversación →
                </button>
                <p className="text-[10px] text-concrete/70 font-sans mt-0.5">
                  Recepción directa activa
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 02 SELECTED WORKS (DYNAMIC FROM CMS) ────────────────────────── */}
      <section className="border-t border-onyx/20 dark:border-concrete/20 bg-concrete dark:bg-dark-canvas">
        <div className="max-w-[1600px] mx-auto px-6 md:px-12 py-24 md:py-36">
          <header className="mb-16 md:mb-24">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-10 h-1 bg-moss dark:bg-moss-bright" aria-hidden />
              <p className="font-ui font-semibold text-[10px] tracking-editorial uppercase text-moss dark:text-moss-bright">
                02 — Projects · Obras Seleccionadas
              </p>
            </div>
            <div className="grid md:grid-cols-12 gap-8 items-end border-b border-onyx/20 dark:border-concrete/20 pb-8">
              <div className="md:col-span-8 flex flex-col md:flex-row md:items-baseline gap-6 md:gap-12">
                <span className="font-mono text-sm tracking-[0.2em] text-moss dark:text-moss-bright tabular-nums">
                  ( 01 / {displayProjects.length.toString().padStart(2, "0")} )
                </span>
                <h2 className="font-serif italic font-light text-5xl md:text-7xl lg:text-8xl text-onyx dark:text-concrete leading-[0.92] text-balance">
                  Selected works
                </h2>
              </div>
              <div className="md:col-span-4 text-left md:text-right">
                <Link
                  to="/projects"
                  className="font-ui font-semibold text-[10px] tracking-editorial uppercase text-moss dark:text-moss-bright hover:underline underline-offset-4 inline-flex items-center gap-1"
                >
                  Ver archivo completo ({projects.length}) →
                </Link>
              </div>
            </div>
          </header>

          <div className="space-y-24 md:space-y-32">
            {displayProjects.map((p, index) => {
              const imgSrc = resolveMediaSrc(p.imageKey, media);
              return (
                <Reveal key={p.slug}>
                  <article className="group relative border-t border-onyx/20 dark:border-concrete/20 pt-8">
                    <Link to={`/projects/${p.slug}`} className="block focus-visible:outline-none">
                      <div className="flex flex-wrap items-baseline justify-between gap-4 mb-4">
                        <div className="flex items-center gap-3 font-mono text-xs md:text-sm tabular-nums">
                          <span className="text-moss dark:text-moss-bright font-medium">( {p.index} )</span>
                          <span className="text-carbon/40 dark:text-concrete/30" aria-hidden="true">·</span>
                          <span className="font-ui font-semibold text-[11px] tracking-[0.18em] uppercase text-onyx dark:text-concrete">
                            {p.type}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 sm:gap-6 font-mono text-[10px] tracking-[0.18em] uppercase text-carbon dark:text-concrete/60 tabular-nums">
                          <span>{p.location}</span>
                          <span className="hidden sm:inline" aria-hidden="true">·</span>
                          <span className="hidden sm:inline">{p.year}</span>
                          <span className="text-moss dark:text-moss-bright flex items-center gap-1 font-ui font-semibold whitespace-nowrap">
                            Abrir Pliego <ArrowUpRight className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      </div>

                      <div className="relative overflow-hidden border border-onyx/20 dark:border-concrete/20 bg-onyx">
                        <div className="absolute top-3 left-3 text-concrete/70 font-mono text-[10px] z-10 pointer-events-none select-none" aria-hidden>+</div>
                        <div className="absolute top-3 right-3 text-concrete/70 font-mono text-[10px] z-10 pointer-events-none select-none" aria-hidden>+</div>
                        <div className="absolute bottom-3 left-3 text-concrete/70 font-mono text-[10px] z-10 pointer-events-none select-none" aria-hidden>+</div>
                        <div className="absolute bottom-3 right-3 text-concrete/70 font-mono text-[10px] z-10 pointer-events-none select-none" aria-hidden>+</div>
                        <div className="absolute bottom-3 right-8 z-10 hidden sm:block bg-onyx/80 px-3 py-1 border border-concrete/20 font-mono text-[9px] text-concrete tracking-widest uppercase tabular-nums">
                          {p.coords}
                        </div>
                        <div className={p.size === "wide" ? "aspect-[21/9] min-h-[280px]" : "aspect-[16/9] min-h-[240px]"}>
                          {imgSrc ? (
                            <img
                              src={imgSrc}
                              alt={`MUNΛRQ — ${p.title}`}
                              loading={index === 0 ? "eager" : "lazy"}
                              decoding="async"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center font-mono text-xs text-concrete/60 uppercase">
                              {p.title}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="mt-8 grid md:grid-cols-12 gap-6 items-start">
                        <div className="md:col-span-6">
                          <h3 className="font-serif italic font-light text-4xl md:text-5xl text-onyx dark:text-concrete group-hover:text-moss dark:group-hover:text-moss-bright transition-colors leading-[0.98]">
                            {p.title}
                          </h3>
                          <p className="font-mono text-[10px] tracking-[0.16em] uppercase text-carbon dark:text-concrete/50 mt-2 tabular-nums">
                            REF. {p.slug.toUpperCase()} · {p.datum}
                          </p>
                        </div>
                        <div className="md:col-span-6">
                          <p className="font-sans text-sm md:text-base leading-relaxed text-carbon dark:text-concrete/80">
                            {p.description}
                          </p>
                        </div>
                      </div>
                    </Link>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── 01 STUDIO & MANIFESTO ───────────────────────────────────────── */}
      <section className="bg-greige dark:bg-dark-surface border-y border-onyx/10 dark:border-concrete/10">
        <div className="max-w-[1600px] mx-auto px-6 md:px-12 py-24 md:py-36">
          <div className="grid md:grid-cols-12 gap-10 items-start">
            <div className="md:col-span-4">
              <div className="w-10 h-1 bg-moss dark:bg-moss-bright mb-4" aria-hidden />
              <p className="font-ui font-semibold text-[10px] tracking-editorial uppercase text-moss dark:text-moss-bright">
                01 — Studio & Manifesto
              </p>
              <p className="mt-2 font-mono text-[10px] tracking-editorial uppercase text-carbon dark:text-concrete/50">
                Infraestructura Permanente
              </p>
              {practiceImgSrc && (
                <div className="mt-8 border border-onyx/20 dark:border-concrete/20 overflow-hidden aspect-[4/3]">
                  <img
                    src={practiceImgSrc}
                    alt="Detalle constructivo de hormigón ciclópeo y musgo"
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
            </div>

            <Reveal className="md:col-span-7 md:col-start-6">
              <p className="font-serif font-light text-3xl md:text-5xl leading-[1.12] text-onyx dark:text-concrete text-balance">
                {homepage.manifestoHeadline}
              </p>
              <p className="mt-8 font-sans text-base leading-relaxed text-carbon dark:text-concrete/70 max-w-prose">
                {homepage.manifestoBody}
              </p>
              <div className="mt-10 flex flex-wrap gap-4">
                <Link
                  to="/studio"
                  className="px-6 py-3 bg-onyx text-concrete dark:bg-moss dark:text-concrete font-ui font-semibold text-[10px] tracking-editorial uppercase hover:bg-moss dark:hover:bg-moss-bright transition-colors"
                >
                  Explorar Práctica del Estudio →
                </Link>
                <Link
                  to="/research"
                  className="px-6 py-3 border border-onyx/25 dark:border-concrete/25 font-ui font-semibold text-[10px] tracking-editorial uppercase text-onyx dark:text-concrete hover:border-moss dark:hover:border-moss-bright transition-colors"
                >
                  Artículos de Investigación ({research.length})
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ── 04 MODULAR TOOLS ECOSYSTEM ──────────────────────────────────── */}
      <section className="border-b border-onyx/20 dark:border-concrete/20 bg-concrete dark:bg-dark-canvas">
        <div className="max-w-[1600px] mx-auto px-6 md:px-12 py-24 md:py-36">
          <header className="mb-14 flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-onyx/20 dark:border-concrete/20 pb-8">
            <div>
              <div className="w-10 h-1 bg-moss dark:bg-moss-bright mb-4" aria-hidden />
              <p className="font-ui font-semibold text-[10px] tracking-editorial uppercase text-moss dark:text-moss-bright mb-2">
                04 — Modular Tools Ecosystem
              </p>
              <h2 className="font-serif font-light text-4xl md:text-6xl text-onyx dark:text-concrete leading-[0.95] text-balance">
                Instrumentos de cálculo y{" "}
                <span className="italic text-moss dark:text-moss-bright">registro abierto</span>.
              </h2>
            </div>
            <Link
              to="/tools"
              className="font-ui font-semibold text-[10px] tracking-editorial uppercase text-moss dark:text-moss-bright hover:underline underline-offset-4 whitespace-nowrap"
            >
              Abrir Catálogo de Herramientas ({modules.length}) →
            </Link>
          </header>

          {/* Cards dinámicos del registro */}
          <div className="grid md:grid-cols-3 gap-6 mb-16">
            {displayModules.map((mod) => (
              <Link
                key={mod.slug}
                to={mod.route || `/tools/${mod.slug}`}
                className="group border border-onyx/20 dark:border-concrete/20 bg-pure dark:bg-dark-surface p-6 flex flex-col justify-between hover:border-moss dark:hover:border-moss-bright transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between font-mono text-[10px] uppercase text-carbon dark:text-concrete/60 mb-4 tabular-nums">
                    <span className="text-moss dark:text-moss-bright font-semibold">{mod.category}</span>
                    <span>{mod.version} · {mod.status}</span>
                  </div>
                  <h3 className="font-serif italic font-light text-2xl md:text-3xl text-onyx dark:text-concrete group-hover:text-moss dark:group-hover:text-moss-bright transition-colors">
                    {mod.name}
                  </h3>
                  <p className="mt-3 font-sans text-xs md:text-sm leading-relaxed text-carbon dark:text-concrete/70">
                    {mod.description}
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-onyx/10 dark:border-concrete/10 flex items-center justify-between font-mono text-[10px] uppercase text-carbon dark:text-concrete/60">
                  <span>{mod.integrationType === "native" ? "Nativo en plataforma" : "Módulo externo"}</span>
                  <span className="text-moss dark:text-moss-bright font-semibold">Abrir →</span>
                </div>
              </Link>
            ))}
          </div>

          {/* Módulo emblemático integrado */}
          <div className="border-t border-onyx/15 dark:border-concrete/15 pt-12">
            <div className="mb-8 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
              <span className="font-ui font-semibold text-[10px] tracking-editorial uppercase text-carbon dark:text-concrete/60">
                Módulo Activo en Portada · Pre-Dimensionador EN 1995-1-1
              </span>
              <Link
                to="/tools/structural-beam-lab"
                className="font-mono text-[10px] uppercase text-moss dark:text-moss-bright hover:underline"
              >
                Ver documentación del módulo →
              </Link>
            </div>
            <StructuralBeamLab />
          </div>
        </div>
      </section>

      {/* ── 05 RESOURCES PREVIEW ────────────────────────────────────────── */}
      <section className="bg-concrete dark:bg-dark-canvas">
        <div className="max-w-[1600px] mx-auto px-6 md:px-12 py-20 md:py-28">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-onyx/20 dark:border-concrete/20 pb-8 mb-12">
            <div>
              <div className="w-10 h-1 bg-moss dark:bg-moss-bright mb-4" aria-hidden />
              <p className="font-ui font-semibold text-[10px] tracking-editorial uppercase text-moss dark:text-moss-bright mb-2">
                05 — Resources & Digital Products
              </p>
              <h2 className="font-serif font-light text-4xl md:text-5xl text-onyx dark:text-concrete">
                Plantillas técnicas y automatización BIM.
              </h2>
            </div>
            <Link
              to="/resources"
              className="font-ui font-semibold text-[10px] tracking-editorial uppercase text-moss dark:text-moss-bright hover:underline underline-offset-4 whitespace-nowrap"
            >
              Ver todos los recursos ({resources.length}) →
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {resources.slice(0, 4).map((r) => (
              <Link
                key={r.slug}
                to={`/resources/${r.slug}`}
                className="border border-onyx/20 dark:border-concrete/20 bg-pure dark:bg-dark-surface p-6 flex flex-col justify-between hover:border-moss dark:hover:border-moss-bright transition-colors"
              >
                <div>
                  <p className="font-mono text-[10px] uppercase text-carbon dark:text-concrete/55 tabular-nums mb-3">
                    ( {r.index} ) · {r.format} · {r.version}
                  </p>
                  <h3 className="font-serif italic text-2xl text-onyx dark:text-concrete">
                    {r.title}
                  </h3>
                  <p className="mt-2 font-sans text-xs text-carbon dark:text-concrete/70 line-clamp-3">
                    {r.subtitle}
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-onyx/10 dark:border-concrete/10 flex items-baseline justify-between font-mono text-xs tabular-nums">
                  <span className="text-onyx dark:text-concrete font-semibold">
                    ${r.priceMXN.toLocaleString("es-MX")} MXN
                  </span>
                  <span className="text-[10px] uppercase text-moss dark:text-moss-bright">
                    Detalle →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
