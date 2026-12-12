import { useMemo, useState } from "react";
import { useCms } from "@/cms/CmsContext";
import { resolveMediaSrc } from "@/core/media/assetMap";
import { Link, useRouter } from "@/core/routing/Router";
import { ArrowLeft, ArrowUpRight } from "lucide-react";

export function ProjectsPage({ onOpenContact }: { onOpenContact: () => void }) {
  const { cms } = useCms();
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

  return (
    <div className="pt-24 md:pt-32 pb-24 bg-concrete dark:bg-dark-canvas">
      <div className="max-w-[1600px] mx-auto px-6 md:px-12">
        <header className="border-b border-onyx/20 dark:border-concrete/20 pb-8 mb-12">
          <div className="w-12 h-1 bg-moss dark:bg-moss-bright mb-4" aria-hidden />
          <p className="font-ui font-semibold text-[10px] tracking-editorial uppercase text-moss dark:text-moss-bright mb-3">
            02 — Projects · Archivo de Obras & Pabellones
          </p>
          <div className="grid md:grid-cols-12 gap-6 items-end">
            <h1 className="md:col-span-7 font-serif italic font-light text-5xl md:text-7xl text-onyx dark:text-concrete leading-[0.94]">
              Selected works
            </h1>
            <div className="md:col-span-5 flex flex-wrap md:justify-end gap-2">
              {types.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setSelectedType(t)}
                  className={`px-3 py-2 font-ui font-semibold text-[10px] tracking-editorial uppercase border transition-colors cursor-pointer whitespace-nowrap ${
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

        {filtered.length === 0 ? (
          <div className="border border-onyx/20 dark:border-concrete/20 p-12 text-center font-mono text-xs uppercase text-carbon dark:text-concrete/60">
            No hay proyectos registrados bajo esta categoría.
          </div>
        ) : (
          <div className="space-y-20">
            {filtered.map((p) => {
              const imgSrc = resolveMediaSrc(p.imageKey, cms.media);
              return (
                <article
                  key={p.slug}
                  className="group border-b border-onyx/15 dark:border-concrete/15 pb-16"
                >
                  <Link to={`/projects/${p.slug}`} className="block">
                    <div className="flex flex-wrap items-baseline justify-between gap-4 mb-4 font-mono text-xs tabular-nums">
                      <div className="flex items-center gap-3">
                        <span className="text-moss dark:text-moss-bright">( {p.index} )</span>
                        <span className="text-carbon/40" aria-hidden>·</span>
                        <span className="font-ui font-semibold uppercase tracking-[0.16em] text-onyx dark:text-concrete">
                          {p.type}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-[10px] uppercase text-carbon dark:text-concrete/60">
                        <span>{p.location}</span>
                        <span aria-hidden>·</span>
                        <span>{p.year}</span>
                        <span className="text-moss dark:text-moss-bright font-ui font-semibold inline-flex items-center gap-1">
                          Abrir Pliego <ArrowUpRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>

                    <div className="relative overflow-hidden border border-onyx/20 dark:border-concrete/20 bg-onyx aspect-[21/9] min-h-[240px]">
                      {imgSrc && (
                        <img
                          src={imgSrc}
                          alt={p.title}
                          loading="lazy"
                          className="w-full h-full object-cover"
                        />
                      )}
                      <div className="absolute bottom-3 right-3 bg-onyx/80 px-3 py-1 border border-concrete/20 font-mono text-[9px] text-concrete tracking-widest uppercase">
                        {p.coords}
                      </div>
                    </div>

                    <div className="mt-8 grid md:grid-cols-12 gap-6">
                      <div className="md:col-span-5">
                        <h2 className="font-serif italic font-light text-4xl md:text-5xl text-onyx dark:text-concrete group-hover:text-moss dark:group-hover:text-moss-bright transition-colors">
                          {p.title}
                        </h2>
                        <p className="mt-2 font-mono text-[10px] uppercase text-carbon dark:text-concrete/55 tabular-nums">
                          {p.area} · {p.carbonMetric}
                        </p>
                      </div>
                      <p className="md:col-span-7 font-sans text-sm md:text-base leading-relaxed text-carbon dark:text-concrete/75">
                        {p.description}
                      </p>
                    </div>
                  </Link>
                </article>
              );
            })}
          </div>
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
  const project = cms.projects.find((p) => p.slug === slug);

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

  const imgSrc = resolveMediaSrc(project.imageKey, cms.media);

  return (
    <div className="pt-24 md:pt-32 pb-24 bg-concrete dark:bg-dark-canvas">
      <div className="max-w-[1600px] mx-auto px-6 md:px-12">
        <Link
          to="/projects"
          className="inline-flex items-center gap-2 font-ui font-semibold text-[10px] tracking-editorial uppercase text-moss dark:text-moss-bright mb-8 hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> 02 · Archivo de Proyectos
        </Link>

        <header className="border-b border-onyx/20 dark:border-concrete/20 pb-8 mb-12">
          <p className="font-mono text-xs uppercase text-carbon dark:text-concrete/60 mb-3 tabular-nums">
            ( {project.index} ) · {project.type} · {project.location} · {project.year}
          </p>
          <h1 className="font-serif italic font-light text-5xl sm:text-7xl text-onyx dark:text-concrete leading-[0.94]">
            {project.title}
          </h1>
        </header>

        {imgSrc && (
          <div className="border border-onyx/20 dark:border-concrete/20 bg-onyx aspect-[21/9] min-h-[260px] overflow-hidden mb-12">
            <img src={imgSrc} alt={project.title} className="w-full h-full object-cover" />
          </div>
        )}

        <div className="grid md:grid-cols-12 gap-10 mb-14">
          <div className="md:col-span-6 space-y-6">
            <p className="font-ui font-semibold text-[10px] tracking-editorial uppercase text-moss dark:text-moss-bright">
              Memoria Descriptiva & Tectónica
            </p>
            <p className="font-sans text-base leading-relaxed text-onyx/90 dark:text-concrete/85">
              {project.description}
            </p>
            <div className="grid grid-cols-2 gap-px bg-onyx/15 dark:bg-concrete/15 border border-onyx/15 dark:border-concrete/15 tabular-nums">
              {[
                { label: "Superficie", value: project.area },
                { label: "Crujía", value: project.crujia },
                { label: "Altura libre", value: project.height },
                { label: "Niveles", value: project.levels },
              ].map((m) => (
                <div key={m.label} className="bg-pure dark:bg-dark-surface p-4">
                  <p className="font-ui text-[9px] tracking-[0.16em] uppercase text-carbon dark:text-concrete/55">
                    {m.label}
                  </p>
                  <p className="font-mono text-sm text-onyx dark:text-concrete mt-1">
                    {m.value}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="md:col-span-6 border border-onyx/20 dark:border-concrete/20 bg-pure dark:bg-dark-surface p-6 md:p-8">
            <p className="font-ui font-semibold text-[10px] tracking-editorial uppercase text-moss dark:text-moss-bright mb-4">
              Paleta Material & Carbono Embebido
            </p>
            <p className="font-mono text-xs text-onyx dark:text-concrete mb-6 pb-4 border-b border-onyx/10 dark:border-concrete/10">
              {project.system} · {project.carbonMetric}
            </p>
            <div className="space-y-4">
              {project.materials.map((mat) => (
                <div
                  key={mat.name}
                  className="flex items-start justify-between gap-4 pb-3 border-b border-onyx/10 dark:border-concrete/10 last:border-b-0"
                >
                  <div>
                    <p className="font-sans text-sm font-medium text-onyx dark:text-concrete">
                      {mat.name}
                    </p>
                    <p className="font-sans text-xs text-carbon dark:text-concrete/60">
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
            <div className="mt-8 pt-6 border-t border-onyx/15 dark:border-concrete/15 flex flex-wrap gap-4">
              <button
                type="button"
                onClick={onOpenContact}
                className="px-5 py-3 bg-onyx text-concrete dark:bg-moss dark:text-concrete font-ui font-semibold text-[10px] tracking-editorial uppercase cursor-pointer hover:bg-moss dark:hover:bg-moss-bright transition-colors"
              >
                Consultar Proyecto Similar →
              </button>
              <a
                href={`#project-${project.slug}`}
                className="px-5 py-3 border border-onyx/25 dark:border-concrete/25 font-ui font-semibold text-[10px] tracking-editorial uppercase text-onyx dark:text-concrete hover:border-moss transition-colors"
              >
                Abrir Planta Esquemática
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
