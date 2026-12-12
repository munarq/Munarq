import { useCms } from "@/cms/CmsContext";
import { resolveMediaSrc } from "@/core/media/assetMap";
import { Link } from "@/core/routing/Router";
import { Reveal } from "@/components/Reveal";
import {
  formatCarbonNotation,
  formatDatumNotation,
} from "@/core/architecture/formatters";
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
  const leadProject = displayProjects[0];
  const secondaryProjects = displayProjects.slice(1, 3);

  const featuredResearch = research.filter((r) => r.featured);
  const displayResearch = (featuredResearch.length > 0 ? featuredResearch : research).slice(0, 3);
  const leadResearchImg =
    resolveMediaSrc(displayResearch[0]?.imageKey || "invernadero-urbano", media) ||
    practiceImgSrc;

  const featuredModules =
    homepage.featuredModuleSlugs.length > 0
      ? modules.filter((m) => homepage.featuredModuleSlugs.includes(m.slug))
      : modules.slice(0, 3);
  const displayModules = (featuredModules.length > 0 ? featuredModules : modules).slice(0, 3);

  const leadProjectImg = leadProject ? resolveMediaSrc(leadProject.imageKey, media) : null;

  return (
    <>
      {/* ── 00 HERO MONUMENTAL ──────────────────────────────────────────── */}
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
              className="absolute inset-0 w-full h-full object-cover filter grayscale brightness-[0.78] contrast-[1.06] pointer-events-none"
            />
          )}
          {/* Directional chiaroscuro: preserves left headline legibility while revealing concrete & vegetation on the right */}
          <div
            className="absolute inset-0 bg-gradient-to-r from-dark-canvas/90 via-dark-canvas/45 to-dark-canvas/10 pointer-events-none"
            aria-hidden
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-dark-canvas/85 via-dark-canvas/15 to-transparent pointer-events-none"
            aria-hidden
          />
        </div>

        {/* Retícula Tapia SVG */}
        <div className="absolute inset-0 z-[1] pointer-events-none opacity-20" aria-hidden>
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
            <p className="font-mono text-[10px] tracking-editorial uppercase text-concrete/85 font-semibold">
              {homepage.heroKicker}
            </p>
          </div>

          <h1 className="font-serif font-light text-concrete leading-[0.88] text-[clamp(2.85rem,9.2vw,10rem)] text-balance tracking-tight max-w-6xl">
            {homepage.heroTitlePrimary}{" "}
            <span className="italic font-light text-moss-bright">{homepage.heroTitleAccent}</span>,
            <br />
            {homepage.heroTitleSuffix}
          </h1>

          <div className="mt-14 grid grid-cols-1 md:grid-cols-12 gap-8 border-t border-concrete/25 pt-8 items-end">
            <div className="md:col-span-6 font-sans text-concrete/90 text-sm md:text-base leading-relaxed max-w-prose">
              <p>{homepage.heroDescription}</p>
            </div>

            <div className="md:col-span-6 grid grid-cols-1 sm:grid-cols-3 gap-6 pt-2 md:pt-0 border-t md:border-t-0 border-concrete/15">
              <div>
                <span className="font-ui text-[10px] tracking-[0.16em] uppercase text-concrete/55 block mb-1.5">
                  Emplazamiento
                </span>
                <p className="font-mono text-[11px] text-concrete uppercase">
                  {homepage.studioLocation}
                </p>
              </div>

              <div>
                <span className="font-ui text-[10px] tracking-[0.16em] uppercase text-concrete/55 block mb-1.5">
                  Archivo
                </span>
                <a
                  href="#selected-works"
                  className="font-ui font-semibold text-[11px] tracking-editorial uppercase text-concrete hover:text-moss-bright transition-colors inline-flex items-center gap-1"
                >
                  Proyectos ({projects.length}) ↓
                </a>
              </div>

              <div className="sm:text-right">
                <span className="font-ui text-[10px] tracking-[0.16em] uppercase text-concrete/55 block mb-1.5">
                  Encargos
                </span>
                <button
                  type="button"
                  onClick={onOpenContact}
                  className="font-ui font-semibold text-[11px] tracking-editorial uppercase text-moss-bright hover:text-concrete transition-colors inline-flex items-center gap-1 cursor-pointer"
                >
                  Contacto →
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 01 PROYECTOS SELECCIONADOS (MONUMENTAL EDITORIAL FOLIO) ─────── */}
      <section
        id="selected-works"
        className="border-t border-onyx/20 dark:border-concrete/20 bg-concrete dark:bg-dark-canvas"
      >
        <div className="max-w-[1600px] mx-auto px-6 md:px-12 py-28 md:py-40">
          <header className="mb-16 md:mb-24">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-10 h-1 bg-moss dark:bg-moss-bright" aria-hidden />
              <p className="font-ui font-semibold text-[10px] tracking-editorial uppercase text-moss dark:text-moss-bright">
                01 — Proyectos Seleccionados
              </p>
            </div>
            <div className="grid md:grid-cols-12 gap-8 items-end border-b border-onyx/20 dark:border-concrete/20 pb-8">
              <div className="md:col-span-8 flex flex-col md:flex-row md:items-baseline gap-4 md:gap-10">
                <span className="font-mono text-xs tracking-[0.2em] text-moss dark:text-moss-bright tabular-nums">
                  ( 01 / {displayProjects.length.toString().padStart(2, "0")} )
                </span>
                <h2 className="font-serif italic font-light text-5xl md:text-7xl lg:text-8xl text-onyx dark:text-concrete leading-[0.92] text-balance">
                  Obra construida & materia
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

          {/* Lead Monumental Plate */}
          {leadProject && (
            <Reveal>
              <article className="group border-b border-onyx/20 dark:border-concrete/20 pb-16 md:pb-24 mb-16 md:mb-24">
                <Link to={`/projects/${leadProject.slug}`} className="block focus-visible:outline-none">
                  <div className="flex flex-wrap items-baseline justify-between gap-4 mb-5">
                    <div className="flex items-center gap-3 font-mono text-xs tabular-nums">
                      <span className="text-moss dark:text-moss-bright font-medium">( {leadProject.index} )</span>
                      <span className="text-carbon/40 dark:text-concrete/30" aria-hidden="true">·</span>
                      <span className="font-ui font-semibold text-[11px] tracking-[0.18em] uppercase text-onyx dark:text-concrete">
                        {leadProject.type}
                      </span>
                    </div>
                    <div className="flex items-center gap-5 font-mono text-[10px] tracking-[0.18em] uppercase text-carbon dark:text-concrete/60 tabular-nums">
                      <span>{leadProject.location}</span>
                      <span className="hidden sm:inline" aria-hidden="true">·</span>
                      <span className="hidden sm:inline">{leadProject.year}</span>
                      <span className="text-moss dark:text-moss-bright flex items-center gap-1 font-ui font-semibold whitespace-nowrap">
                        Abrir Pliego <ArrowUpRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>

                  <div className="relative overflow-hidden border border-onyx/20 dark:border-concrete/20 bg-greige dark:bg-dark-surface">
                    <div className="absolute top-3 left-3 text-concrete/80 font-mono text-[10px] z-10 pointer-events-none select-none" aria-hidden>+</div>
                    <div className="absolute top-3 right-3 text-concrete/80 font-mono text-[10px] z-10 pointer-events-none select-none" aria-hidden>+</div>
                    <div className="absolute bottom-3 left-3 text-concrete/80 font-mono text-[10px] z-10 pointer-events-none select-none" aria-hidden>+</div>
                    <div className="absolute bottom-3 right-3 text-concrete/80 font-mono text-[10px] z-10 pointer-events-none select-none" aria-hidden>+</div>
                    <div className="absolute bottom-3 right-8 z-10 hidden sm:block bg-onyx/80 px-3 py-1 border border-concrete/20 font-mono text-[9px] text-concrete tracking-widest uppercase tabular-nums">
                      {leadProject.coords}
                    </div>
                    <div className="aspect-[21/9] min-h-[280px]">
                      {leadProjectImg ? (
                        <img
                          src={leadProjectImg}
                          alt={`MUNΛRQ — ${leadProject.title}`}
                          loading="eager"
                          decoding="async"
                          className="w-full h-full object-cover brightness-[0.98] contrast-[1.03]"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center font-mono text-xs text-carbon dark:text-concrete/60 uppercase">
                          {leadProject.title}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-8 grid md:grid-cols-12 gap-6 items-start">
                    <div className="md:col-span-5">
                      <h3 className="font-serif italic font-light text-4xl md:text-6xl text-onyx dark:text-concrete group-hover:text-moss dark:group-hover:text-moss-bright transition-colors leading-[0.96]">
                        {leadProject.title}
                      </h3>
                      <p className="font-mono text-[10px] tracking-[0.14em] uppercase text-carbon dark:text-concrete/60 mt-3 tabular-nums">
                        {leadProject.area} · {formatDatumNotation(leadProject.datum)}
                      </p>
                      <p className="font-mono text-[10px] tracking-[0.12em] uppercase text-moss dark:text-moss-bright mt-1 tabular-nums">
                        {formatCarbonNotation(leadProject.carbonMetric)}
                      </p>
                    </div>
                    <div className="md:col-span-7">
                      <p className="font-sans text-sm md:text-base leading-relaxed text-carbon dark:text-concrete/80 max-w-prose">
                        {leadProject.description}
                      </p>
                    </div>
                  </div>
                </Link>
              </article>
            </Reveal>
          )}

          {/* Secondary Two-Column Monograph Spread */}
          {secondaryProjects.length > 0 && (
            <div className="grid md:grid-cols-2 gap-12 lg:gap-16">
              {secondaryProjects.map((p) => {
                const imgSrc = resolveMediaSrc(p.imageKey, media);
                return (
                  <Reveal key={p.slug}>
                    <article className="group">
                      <Link to={`/projects/${p.slug}`} className="block focus-visible:outline-none">
                        <div className="flex items-baseline justify-between gap-4 mb-4 font-mono text-[10px] tracking-[0.18em] uppercase text-carbon dark:text-concrete/60 tabular-nums">
                          <span className="text-moss dark:text-moss-bright font-semibold">
                            ( {p.index} ) · {p.type}
                          </span>
                          <span>{p.location} · {p.year}</span>
                        </div>

                        <div className="relative overflow-hidden border border-onyx/20 dark:border-concrete/20 bg-greige dark:bg-dark-surface aspect-[16/10]">
                          <div className="absolute top-3 left-3 text-concrete/80 font-mono text-[10px] z-10 pointer-events-none select-none" aria-hidden>+</div>
                          <div className="absolute bottom-3 right-3 text-concrete/80 font-mono text-[10px] z-10 pointer-events-none select-none" aria-hidden>+</div>
                          {imgSrc ? (
                            <img
                              src={imgSrc}
                              alt={`MUNΛRQ — ${p.title}`}
                              loading="lazy"
                              decoding="async"
                              className="w-full h-full object-cover brightness-[0.98] contrast-[1.03]"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center font-mono text-xs text-carbon dark:text-concrete/60 uppercase">
                              {p.title}
                            </div>
                          )}
                        </div>

                        <div className="mt-6 flex items-baseline justify-between gap-4">
                          <h3 className="font-serif italic font-light text-3xl md:text-4xl text-onyx dark:text-concrete group-hover:text-moss dark:group-hover:text-moss-bright transition-colors">
                            {p.title}
                          </h3>
                          <span className="font-ui font-semibold text-[10px] tracking-editorial uppercase text-moss dark:text-moss-bright inline-flex items-center gap-1 shrink-0">
                            Pliego <ArrowUpRight className="w-3.5 h-3.5" />
                          </span>
                        </div>
                        <p className="mt-3 font-sans text-sm leading-relaxed text-carbon dark:text-concrete/75 line-clamp-3">
                          {p.description}
                        </p>
                        <p className="mt-4 font-mono text-[10px] tracking-[0.14em] uppercase text-carbon dark:text-concrete/55 tabular-nums">
                          {p.area} · {p.system}
                        </p>
                      </Link>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* ── 02 INVESTIGACIÓN & EXPLORACIÓN ──────────────────────────────── */}
      <section className="bg-greige dark:bg-dark-surface border-y border-onyx/15 dark:border-concrete/15">
        <div className="max-w-[1600px] mx-auto px-6 md:px-12 py-28 md:py-40">
          <div className="grid md:grid-cols-12 gap-12 items-start">
            <div className="md:col-span-4 space-y-6">
              <div>
                <div className="w-10 h-1 bg-moss dark:bg-moss-bright mb-4" aria-hidden />
                <p className="font-ui font-semibold text-[10px] tracking-editorial uppercase text-moss dark:text-moss-bright">
                  02 — Investigación & Exploración
                </p>
                <h2 className="mt-4 font-serif italic font-light text-4xl md:text-5xl text-onyx dark:text-concrete leading-[0.95]">
                  Materia, clima & protocolo.
                </h2>
              </div>

              <p className="font-sans text-sm leading-relaxed text-carbon dark:text-concrete/75">
                Cuadernos técnicos y ensayos sobre puzolanas volcánicas, envolventes vegetales y
                optimización de crujías bajas en carbono.
              </p>

              {leadResearchImg && (
                <div className="border border-onyx/20 dark:border-concrete/20 overflow-hidden aspect-[4/3] bg-concrete dark:bg-dark-canvas">
                  <img
                    src={leadResearchImg}
                    alt="Archivo de investigación material MUNΛRQ"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover brightness-[0.98] contrast-[1.03]"
                  />
                </div>
              )}

              <Link
                to="/research"
                className="inline-flex items-center gap-1 font-ui font-semibold text-[10px] tracking-editorial uppercase text-moss dark:text-moss-bright hover:underline underline-offset-4"
              >
                Explorar biblioteca ({research.length}) →
              </Link>
            </div>

            <div className="md:col-span-7 md:col-start-6 border-t border-onyx/20 dark:border-concrete/20 divide-y divide-onyx/15 dark:divide-concrete/15">
              {displayResearch.map((article) => (
                <Reveal key={article.slug}>
                  <Link
                    to={`/research/${article.slug}`}
                    className="group block py-8 md:py-10 focus-visible:outline-none"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-[10px] uppercase text-carbon dark:text-concrete/55 mb-3 tabular-nums">
                      <span className="text-moss dark:text-moss-bright font-semibold">
                        ( {article.index} ) · {article.discipline}
                      </span>
                      <span>
                        {article.publishedDate} · {article.readTime}
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between gap-6">
                      <h3 className="font-serif italic font-light text-2xl md:text-4xl text-onyx dark:text-concrete group-hover:text-moss dark:group-hover:text-moss-bright transition-colors leading-[1.05]">
                        {article.title}
                      </h3>
                      <ArrowUpRight className="w-4 h-4 shrink-0 text-moss dark:text-moss-bright opacity-70 group-hover:opacity-100 transition-opacity" />
                    </div>
                    <p className="mt-3 font-sans text-sm leading-relaxed text-carbon dark:text-concrete/75 max-w-prose">
                      {article.summary}
                    </p>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── 03 PRÁCTICA COMPUTACIONAL & ESTUDIO ─────────────────────────── */}
      <section className="bg-concrete dark:bg-dark-canvas border-b border-onyx/20 dark:border-concrete/20">
        <div className="max-w-[1600px] mx-auto px-6 md:px-12 py-28 md:py-40">
          <div className="grid md:grid-cols-12 gap-12 items-start">
            <div className="md:col-span-5">
              <div className="w-10 h-1 bg-moss dark:bg-moss-bright mb-4" aria-hidden />
              <p className="font-ui font-semibold text-[10px] tracking-editorial uppercase text-moss dark:text-moss-bright mb-2">
                03 — Práctica Computacional
              </p>
              <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-carbon dark:text-concrete/55 mb-8">
                Espacio · Tectónica · Algoritmo
              </p>
              {practiceImgSrc && (
                <div className="border border-onyx/20 dark:border-concrete/20 overflow-hidden aspect-[4/3] bg-greige dark:bg-dark-surface">
                  <img
                    src={practiceImgSrc}
                    alt="Detalle constructivo de hormigón ciclópeo y musgo"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover brightness-[0.98] contrast-[1.03]"
                  />
                </div>
              )}
            </div>

            <Reveal className="md:col-span-6 md:col-start-7 flex flex-col justify-between">
              <p className="font-serif font-light text-3xl md:text-5xl leading-[1.12] text-onyx dark:text-concrete text-balance">
                {homepage.manifestoHeadline}
              </p>
              <p className="mt-8 font-sans text-base leading-relaxed text-carbon dark:text-concrete/75 max-w-prose">
                {homepage.manifestoBody}
              </p>

              <dl className="mt-10 grid grid-cols-3 gap-6 border-y border-onyx/15 dark:border-concrete/15 py-6">
                <div>
                  <dt className="font-ui text-[10px] tracking-[0.16em] uppercase text-carbon dark:text-concrete/55">
                    Sustrato
                  </dt>
                  <dd className="font-mono text-xs text-onyx dark:text-concrete mt-1">
                    Masa Mineral
                  </dd>
                </div>
                <div>
                  <dt className="font-ui text-[10px] tracking-[0.16em] uppercase text-carbon dark:text-concrete/55">
                    Envolvente
                  </dt>
                  <dd className="font-mono text-xs text-onyx dark:text-concrete mt-1">
                    Bioclima Pasivo
                  </dd>
                </div>
                <div>
                  <dt className="font-ui text-[10px] tracking-[0.16em] uppercase text-carbon dark:text-concrete/55">
                    Método
                  </dt>
                  <dd className="font-mono text-xs text-onyx dark:text-concrete mt-1">
                    Cálculo & BIM
                  </dd>
                </div>
              </dl>

              <div className="mt-10 flex flex-wrap gap-4">
                <Link
                  to="/studio"
                  className="px-7 py-4 bg-onyx text-concrete dark:bg-moss dark:text-concrete font-ui font-semibold text-[10px] tracking-editorial uppercase hover:bg-moss dark:hover:bg-moss-bright transition-colors"
                >
                  Conocer la Práctica del Estudio →
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ── 04 HERRAMIENTAS DIGITALES (ÍNDICE DEL ECOSISTEMA) ───────────── */}
      <section className="bg-pure dark:bg-dark-surface border-b border-onyx/20 dark:border-concrete/20">
        <div className="max-w-[1600px] mx-auto px-6 md:px-12 py-28 md:py-40">
          <header className="mb-16 flex flex-col md:flex-row md:items-end justify-between gap-8 border-b border-onyx/20 dark:border-concrete/20 pb-8">
            <div>
              <div className="w-10 h-1 bg-moss dark:bg-moss-bright mb-4" aria-hidden />
              <p className="font-ui font-semibold text-[10px] tracking-editorial uppercase text-moss dark:text-moss-bright mb-3">
                04 — Herramientas Digitales
              </p>
              <h2 className="font-serif font-light text-5xl md:text-7xl text-onyx dark:text-concrete leading-[0.94] text-balance">
                MUNΛRQ <span className="italic text-moss dark:text-moss-bright">Herramientas</span>
              </h2>
              <p className="mt-4 font-sans text-sm md:text-base text-carbon dark:text-concrete/75 max-w-xl leading-relaxed">
                Ecosistema creciente de instrumentos computacionales, flujos BIM y calculadoras
                técnicas conectadas a nuestra práctica arquitectónica.
              </p>
            </div>
            <Link
              to="/tools"
              className="font-ui font-semibold text-[10px] tracking-editorial uppercase text-moss dark:text-moss-bright hover:underline underline-offset-4 whitespace-nowrap"
            >
              Explorar ecosistema ({modules.length}) →
            </Link>
          </header>

          <div className="grid md:grid-cols-3 gap-6">
            {displayModules.map((mod) => (
              <Link
                key={mod.slug}
                to={mod.route || `/tools/${mod.slug}`}
                className="group border border-onyx/20 dark:border-concrete/20 bg-concrete/40 dark:bg-dark-canvas p-7 flex flex-col justify-between hover:border-moss dark:hover:border-moss-bright transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between font-mono text-[10px] uppercase text-carbon dark:text-concrete/60 mb-5 tabular-nums">
                    <span className="text-moss dark:text-moss-bright font-semibold">{mod.category}</span>
                    <span>{mod.version} · {mod.status}</span>
                  </div>
                  <h3 className="font-serif italic font-light text-3xl text-onyx dark:text-concrete group-hover:text-moss dark:group-hover:text-moss-bright transition-colors leading-[1.08]">
                    {mod.name}
                  </h3>
                  <p className="mt-4 font-sans text-sm leading-relaxed text-carbon dark:text-concrete/75">
                    {mod.description}
                  </p>
                </div>

                <div className="mt-8 pt-4 border-t border-onyx/10 dark:border-concrete/10 flex items-center justify-between font-mono text-[10px] uppercase text-carbon dark:text-concrete/60">
                  <span>
                    {mod.integrationType === "native"
                      ? "Nativo en plataforma"
                      : mod.integrationType === "embedded"
                        ? "App embebida"
                        : "Módulo externo"}
                  </span>
                  <span className="text-moss dark:text-moss-bright font-semibold inline-flex items-center gap-1">
                    Ejecutar <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>

          {/* Quiet Resources Bar */}
          <div className="mt-14 pt-8 border-t border-onyx/15 dark:border-concrete/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-baseline gap-4">
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-carbon dark:text-concrete/60">
                05 — Recursos & Plantillas BIM ({resources.length})
              </span>
              <span className="font-sans text-xs text-carbon dark:text-concrete/70">
                Plantillas paramétricas, grafos Dynamo y matrices normativas listas para despacho.
              </span>
            </div>
            <Link
              to="/resources"
              className="font-ui font-semibold text-[10px] tracking-editorial uppercase text-onyx dark:text-concrete hover:text-moss dark:hover:text-moss-bright transition-colors whitespace-nowrap"
            >
              Ver recursos técnicos →
            </Link>
          </div>
        </div>
      </section>

      {/* ── CLOSING ARCHITECTURAL THESIS ────────────────────────────────── */}
      <section className="bg-concrete dark:bg-dark-canvas">
        <div className="max-w-[1600px] mx-auto px-6 md:px-12 py-24 md:py-32">
          <Reveal>
            <div className="max-w-5xl">
              <p className="font-serif italic font-light text-4xl sm:text-5xl md:text-6xl text-onyx dark:text-concrete leading-[1.06] text-balance">
                La arquitectura no es un objeto aislado. Es un sistema interconectado.
              </p>
              <p className="mt-6 font-mono text-[10px] tracking-[0.26em] uppercase text-moss dark:text-moss-bright">
                MUNΛRQ · {homepage.studioLocation}
              </p>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
