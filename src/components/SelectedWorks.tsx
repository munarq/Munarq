import { motion } from "motion/react";
import { projects } from "@/lib/projects";
import { ArrowUpRight } from "lucide-react";

export function SelectedWorks() {
  const totalProjects = projects.length.toString().padStart(2, "0");

  return (
    <section
      id="works"
      className="border-t border-onyx/20 dark:border-concrete/20 bg-concrete dark:bg-dark-canvas"
    >
      <div className="max-w-[1600px] mx-auto px-6 md:px-12 py-24 md:py-40">
        
        {/* ── Encabezado Editorial (Lenval & Tapia) ───────── */}
        <header className="mb-20 md:mb-32">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-10 h-1 bg-moss dark:bg-moss-bright" aria-hidden />
            <p className="font-ui font-semibold text-[10px] tracking-editorial uppercase text-moss dark:text-moss-bright">
              02 — Selected Works · Índice de Pliegos
            </p>
          </div>

          <div className="grid md:grid-cols-12 gap-8 items-end border-b border-onyx/20 dark:border-concrete/20 pb-8">
            <div className="md:col-span-8 flex flex-col md:flex-row md:items-baseline gap-6 md:gap-12">
              <span className="font-mono text-sm tracking-[0.2em] text-moss dark:text-moss-bright tabular-nums">
                ( 01 / {totalProjects} )
              </span>
              <h2 className="font-serif italic font-light text-5xl md:text-7xl lg:text-8xl text-onyx dark:text-concrete leading-[0.92] text-balance">
                Selected works
              </h2>
            </div>
            <div className="md:col-span-4 text-left md:text-right">
              <span className="font-mono text-[10px] tracking-editorial uppercase text-carbon dark:text-concrete/60 block">
                2022 — 2025 · Obras & Pabellones Bioculturales
              </span>
              <span className="font-ui text-[11px] text-moss dark:text-moss-bright mt-1 block tracking-wider uppercase">
                Seleccione una obra para desplegar su pliego técnico
              </span>
            </div>
          </div>
        </header>

        {/* ── Lista de Proyectos como Pliegos de Índice ──── */}
        <div className="space-y-24 md:space-y-36">
          {projects.map((p, index) => {
            const isWide = p.size === "wide";

            return (
              <article key={p.slug} className="group relative">
                {/* 1. Línea animada de 1px que se dibuja de izquierda a derecha */}
                <motion.div
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
                  className="origin-left h-px bg-onyx/20 dark:bg-concrete/20 mb-8"
                  aria-hidden
                />

                <a href={`#project-${p.slug}`} className="block focus-visible:outline-none">
                  {/* 2. Barra Superior de Indexación */}
                  <div className="flex flex-wrap items-baseline justify-between gap-4 mb-4">
                    <div className="flex items-center gap-3 font-mono text-xs md:text-sm tabular-nums">
                      <span className="text-moss dark:text-moss-bright font-medium">
                        ( {p.index} )
                      </span>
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
                        Abrir Pliego <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                      </span>
                    </div>
                  </div>

                  {/* 3. Marco de Imagen Arquitectónica con Crosshairs */}
                  <motion.div
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-40px" }}
                    transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                    className="relative overflow-hidden border border-onyx/20 dark:border-concrete/20 bg-onyx"
                  >
                    {/* Cruces de replanteo técnicas */}
                    <div className="absolute top-3 left-3 text-concrete/70 font-mono text-[10px] z-10 pointer-events-none select-none" aria-hidden>+</div>
                    <div className="absolute top-3 right-3 text-concrete/70 font-mono text-[10px] z-10 pointer-events-none select-none" aria-hidden>+</div>
                    <div className="absolute bottom-3 left-3 text-concrete/70 font-mono text-[10px] z-10 pointer-events-none select-none" aria-hidden>+</div>
                    <div className="absolute bottom-3 right-3 text-concrete/70 font-mono text-[10px] z-10 pointer-events-none select-none" aria-hidden>+</div>

                    {/* Coordenadas GPS en esquina inferior derecha */}
                    <div className="absolute bottom-3 right-8 z-10 hidden sm:block bg-onyx/80 backdrop-blur-xs px-3 py-1 border border-concrete/20 font-mono text-[9px] text-concrete tracking-widest uppercase tabular-nums">
                      {p.coords}
                    </div>

                    <div className={isWide ? "aspect-[21/9] min-h-[300px]" : "aspect-[16/9] min-h-[260px]"}>
                      <img
                        src={p.image}
                        alt={`MUNΛRQ — ${p.title} (${p.location})`}
                        loading={index === 0 ? "eager" : "lazy"}
                        decoding="async"
                        className="w-full h-full object-cover transition-all duration-700 ease-out group-hover:scale-[1.025]"
                      />
                    </div>
                  </motion.div>

                  {/* 4. Título & Memoria Descriptiva */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-40px" }}
                    transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                    className="mt-8 grid md:grid-cols-12 gap-6 items-start"
                  >
                    <div className="md:col-span-6">
                      <h3 className="font-serif italic font-light text-4xl md:text-5xl lg:text-6xl text-onyx dark:text-concrete group-hover:text-moss dark:group-hover:text-moss-bright transition-colors leading-[0.98] text-balance">
                        {p.title}
                      </h3>
                      <p className="font-mono text-[10px] tracking-[0.16em] uppercase text-carbon dark:text-concrete/50 mt-2 tabular-nums">
                        REF. {p.slug.toUpperCase()} · DATUM: {p.datum}
                      </p>
                    </div>

                    <div className="md:col-span-6">
                      <p className="font-sans text-sm md:text-base leading-relaxed text-carbon dark:text-concrete/80 text-pretty">
                        {p.description}
                      </p>
                    </div>
                  </motion.div>

                  {/* 5. Tabla Técnica Tapia (Banda de 4 cuadrantes) */}
                  <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-30px" }}
                    transition={{ duration: 0.65, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className="mt-8 border border-onyx/20 dark:border-concrete/20 bg-pure dark:bg-dark-surface grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-onyx/15 dark:divide-concrete/15 tabular-nums"
                  >
                    <div className="p-4 md:p-5">
                      <p className="font-ui text-[9px] tracking-[0.16em] uppercase text-carbon dark:text-concrete/50 mb-1">
                        Sistema Estructural
                      </p>
                      <p className="font-sans text-xs font-medium text-onyx dark:text-concrete line-clamp-2">
                        {p.system}
                      </p>
                    </div>

                    <div className="p-4 md:p-5 bg-greige/40 dark:bg-dark-canvas/40">
                      <p className="font-ui text-[9px] tracking-[0.16em] uppercase text-carbon dark:text-concrete/50 mb-1">
                        Balance CO₂
                      </p>
                      <p className="font-mono text-xs font-semibold text-moss dark:text-moss-bright truncate">
                        {p.carbonMetric}
                      </p>
                    </div>

                    <div className="p-4 md:p-5">
                      <p className="font-ui text-[9px] tracking-[0.16em] uppercase text-carbon dark:text-concrete/50 mb-1">
                        Superficie & Crujía
                      </p>
                      <p className="font-mono text-xs text-onyx dark:text-concrete truncate">
                        {p.area} · {p.span}
                      </p>
                    </div>

                    <div className="p-4 md:p-5 bg-greige/40 dark:bg-dark-canvas/40 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-ui text-[9px] tracking-[0.16em] uppercase text-carbon dark:text-concrete/50 mb-1">
                          Materialidad Principal
                        </p>
                        <p className="font-sans text-xs text-onyx dark:text-concrete truncate">
                          {p.materials[0]?.name ?? "Piedra y Cal"}
                        </p>
                      </div>
                      <span className="font-mono text-[9px] text-moss dark:text-moss-bright uppercase tracking-wider shrink-0">
                        PLIEGO →
                      </span>
                    </div>
                  </motion.div>
                </a>
              </article>
            );
          })}
        </div>

        {/* ── Pie de Sección con Kicker de Cierre ─────────── */}
        <div className="mt-24 pt-8 border-t border-onyx/20 dark:border-concrete/20 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 font-mono text-[10px] tracking-editorial uppercase text-carbon dark:text-concrete/60">
          <span>CATÁLOGO COMPLETO DE PROYECTOS DISPONIBLE BAJO ACUERDO DE CONFIDENCIALIDAD</span>
          <span className="text-moss dark:text-moss-bright">MUNΛRQ ARCHIVE 2022–2026</span>
        </div>

      </div>
    </section>
  );
}
