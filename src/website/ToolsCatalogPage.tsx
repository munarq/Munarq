import { useMemo, useState } from "react";
import { useCms } from "@/cms/CmsContext";
import { resolveMediaSrc } from "@/core/media/assetMap";
import { Link, useRouter } from "@/core/routing/Router";
import { HybridModuleRunner } from "@/modules/registry";
import type { ModuleCategory } from "@/core/types/platform";
import { ArrowLeft, ArrowUpRight, Search } from "lucide-react";

const CATEGORIES: Array<"ALL" | ModuleCategory> = [
  "ALL",
  "STRUCTURAL",
  "ENVIRONMENTAL",
  "COMPUTATIONAL",
  "BIM",
];

export function ToolsCatalogPage() {
  const { segments } = useRouter();
  const activeSlug = segments[1];

  if (activeSlug) {
    return <ToolDetailView slug={activeSlug} />;
  }

  return <ToolsDirectoryView />;
}

function ToolsDirectoryView() {
  const { cms } = useCms();
  const [category, setCategory] = useState<"ALL" | ModuleCategory>("ALL");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return cms.modules.filter((m) => {
      const catOk = category === "ALL" || m.category === category;
      if (!catOk) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q) ||
        (m.compatibility ?? []).some((c) => c.toLowerCase().includes(q))
      );
    });
  }, [cms.modules, category, query]);

  return (
    <div className="pt-24 md:pt-32 pb-24 bg-concrete dark:bg-dark-canvas">
      <div className="max-w-[1600px] mx-auto px-6 md:px-12">
        <header className="border-b border-onyx/20 dark:border-concrete/20 pb-8 mb-12">
          <div className="w-12 h-1 bg-moss dark:bg-moss-bright mb-4" aria-hidden />
          <p className="font-ui font-semibold text-[10px] tracking-editorial uppercase text-moss dark:text-moss-bright mb-3">
            04 — Tools · Registro Modular de Aplicaciones
          </p>
          <div className="grid md:grid-cols-12 gap-8 items-end">
            <div className="md:col-span-7">
              <h1 className="font-serif font-light text-5xl md:text-7xl text-onyx dark:text-concrete leading-[0.95] text-balance">
                Ecosistema de{" "}
                <span className="italic text-moss dark:text-moss-bright">herramientas</span>.
              </h1>
            </div>
            <div className="md:col-span-5">
              <p className="font-sans text-sm leading-relaxed text-carbon dark:text-concrete/70">
                Catálogo dinámico generado desde el registro central de módulos.
                Calculadoras nativas, utilidades BIM y aplicaciones independientes bajo
                el mismo lenguaje arquitectónico.
              </p>
            </div>
          </div>

          {/* Controles de filtrado y búsqueda */}
          <div className="mt-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4 pt-6 border-t border-onyx/10 dark:border-concrete/10">
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCategory(c)}
                  className={`px-3 py-2 font-ui font-semibold text-[10px] tracking-editorial uppercase border transition-colors cursor-pointer whitespace-nowrap ${
                    category === c
                      ? "bg-onyx text-concrete border-onyx dark:bg-moss dark:border-moss"
                      : "border-onyx/20 dark:border-concrete/20 text-carbon dark:text-concrete/70 hover:border-moss"
                  }`}
                >
                  {c === "ALL" ? "Todos" : c}
                </button>
              ))}
            </div>

            <div className="relative w-full lg:w-72">
              <Search className="w-3.5 h-3.5 text-carbon dark:text-concrete/50 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar módulo o normativa…"
                aria-label="Buscar módulo o normativa"
                className="w-full pl-9 pr-3 py-2 bg-pure dark:bg-dark-surface border border-onyx/20 dark:border-concrete/20 font-sans text-xs text-onyx dark:text-concrete placeholder:text-carbon/50 dark:placeholder:text-concrete/40"
              />
            </div>
          </div>
        </header>

        {filtered.length === 0 ? (
          <div className="border border-onyx/20 dark:border-concrete/20 p-12 text-center space-y-4">
            <p className="font-mono text-xs uppercase text-carbon dark:text-concrete/60">
              No se encontraron herramientas para los criterios seleccionados.
            </p>
            <button
              type="button"
              onClick={() => {
                setCategory("ALL");
                setQuery("");
              }}
              className="px-5 py-2.5 border border-onyx/25 dark:border-concrete/25 font-ui font-semibold text-[10px] tracking-editorial uppercase text-onyx dark:text-concrete cursor-pointer"
            >
              Restablecer filtros
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-8">
            {filtered.map((mod) => {
              const thumbSrc = resolveMediaSrc(mod.thumbnail, cms.media);
              return (
                <article
                  key={mod.slug}
                  className="group border border-onyx/20 dark:border-concrete/20 bg-pure dark:bg-dark-surface flex flex-col justify-between hover:border-moss dark:hover:border-moss-bright transition-colors"
                >
                  <Link to={`/tools/${mod.slug}`} className="block p-6 md:p-8 flex-1">
                    {/* Metadata sin pills */}
                    <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase text-carbon dark:text-concrete/60 pb-4 mb-6 border-b border-onyx/10 dark:border-concrete/10 tabular-nums">
                      <div className="flex items-center gap-2">
                        <span className="text-moss dark:text-moss-bright font-semibold">
                          {mod.category}
                        </span>
                        <span aria-hidden>·</span>
                        <span>{mod.version}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span>{mod.integrationType === "native" ? "Nativo" : mod.integrationType === "embedded" ? "Embebido" : "Externo"}</span>
                        <span aria-hidden>·</span>
                        <span className="text-onyx dark:text-concrete font-medium">
                          {mod.status}
                        </span>
                      </div>
                    </div>

                    {thumbSrc && (
                      <div className="border border-onyx/15 dark:border-concrete/15 aspect-[16/8] overflow-hidden mb-6 bg-onyx">
                        <img
                          src={thumbSrc}
                          alt={mod.name}
                          loading="lazy"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}

                    <h2 className="font-serif italic font-light text-3xl md:text-4xl text-onyx dark:text-concrete group-hover:text-moss dark:group-hover:text-moss-bright transition-colors leading-tight">
                      {mod.name}
                    </h2>
                    <p className="mt-3 font-sans text-sm leading-relaxed text-carbon dark:text-concrete/75">
                      {mod.description}
                    </p>

                    {mod.compatibility && mod.compatibility.length > 0 && (
                      <p className="mt-5 font-mono text-[10px] uppercase text-carbon dark:text-concrete/55">
                        {mod.compatibility.join(" · ")}
                      </p>
                    )}
                  </Link>

                  <div className="px-6 md:px-8 py-4 border-t border-onyx/10 dark:border-concrete/10 flex items-center justify-between font-mono text-[10px] uppercase text-carbon dark:text-concrete/60 tabular-nums">
                    <span>Release {mod.releaseDate || "2026"}</span>
                    <Link
                      to={`/tools/${mod.slug}`}
                      className="font-ui font-semibold text-moss dark:text-moss-bright inline-flex items-center gap-1 hover:underline"
                    >
                      Abrir Módulo <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function ToolDetailView({ slug }: { slug: string }) {
  const { cms } = useCms();
  const mod = cms.modules.find((m) => m.slug === slug);

  if (!mod) {
    return (
      <div className="pt-32 pb-24 max-w-[1600px] mx-auto px-6 md:px-12">
        <Link
          to="/tools"
          className="inline-flex items-center gap-2 font-ui text-xs tracking-editorial uppercase text-moss dark:text-moss-bright mb-8"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Volver a Herramientas
        </Link>
        <p className="font-serif text-3xl text-onyx dark:text-concrete">
          Módulo no encontrado en el registro.
        </p>
      </div>
    );
  }

  const related = cms.modules
    .filter((other) => other.slug !== mod.slug)
    .sort((a, b) =>
      a.category === mod.category && b.category !== mod.category ? -1 : 1
    )
    .slice(0, 2);

  return (
    <div className="pt-24 md:pt-32 pb-24 bg-concrete dark:bg-dark-canvas">
      <div className="max-w-[1600px] mx-auto px-6 md:px-12">
        <Link
          to="/tools"
          className="inline-flex items-center gap-2 font-ui font-semibold text-[10px] tracking-editorial uppercase text-moss dark:text-moss-bright mb-8 hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> 04 · Catálogo de Herramientas
        </Link>

        {/* Encabezado heredado del sistema visual permanente */}
        <header className="border-b border-onyx/20 dark:border-concrete/20 pb-8 mb-12">
          <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] uppercase text-carbon dark:text-concrete/60 mb-3 tabular-nums">
            <span className="text-moss dark:text-moss-bright font-semibold">{mod.category}</span>
            <span aria-hidden>·</span>
            <span>{mod.version}</span>
            <span aria-hidden>·</span>
            <span>{mod.status}</span>
            <span aria-hidden>·</span>
            <span>{mod.releaseDate}</span>
          </div>
          <div className="grid md:grid-cols-12 gap-8 items-end">
            <h1 className="md:col-span-7 font-serif font-light text-4xl sm:text-6xl text-onyx dark:text-concrete leading-[0.98]">
              {mod.name}
            </h1>
            <p className="md:col-span-5 font-sans text-sm leading-relaxed text-carbon dark:text-concrete/75">
              {mod.description}
            </p>
          </div>
        </header>

        {/* Espacio de ejecución híbrido */}
        <section aria-label="Espacio de ejecución del módulo" className="mb-16">
          <HybridModuleRunner module={mod} />
        </section>

        {/* Documentación & Compatibilidad */}
        <section className="grid md:grid-cols-12 gap-8 border-t border-onyx/20 dark:border-concrete/20 pt-12 mb-16">
          <div className="md:col-span-7">
            <h2 className="font-ui font-semibold text-[10px] tracking-editorial uppercase text-moss dark:text-moss-bright mb-4">
              Especificación & Documentación Técnica
            </h2>
            <p className="font-sans text-sm md:text-base leading-relaxed text-onyx/85 dark:text-concrete/80">
              {mod.documentation || mod.description}
            </p>
          </div>
          <div className="md:col-span-5 border border-onyx/20 dark:border-concrete/20 bg-pure dark:bg-dark-surface p-6">
            <h3 className="font-ui font-semibold text-[10px] tracking-editorial uppercase text-carbon dark:text-concrete/60 mb-4 pb-2 border-b border-onyx/10 dark:border-concrete/10">
              Contrato de Integración
            </h3>
            <dl className="space-y-2.5 text-xs tabular-nums">
              <div className="flex justify-between">
                <dt className="font-ui uppercase text-carbon dark:text-concrete/60">Tipo</dt>
                <dd className="font-mono text-onyx dark:text-concrete uppercase">{mod.integrationType}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="font-ui uppercase text-carbon dark:text-concrete/60">Versión</dt>
                <dd className="font-mono text-onyx dark:text-concrete">{mod.version}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="font-ui uppercase text-carbon dark:text-concrete/60">Compatibilidad</dt>
                <dd className="font-mono text-onyx dark:text-concrete text-right">
                  {(mod.compatibility ?? []).join(" · ") || "Web"}
                </dd>
              </div>
            </dl>
          </div>
        </section>

        {/* Herramientas relacionadas generadas automáticamente */}
        {related.length > 0 && (
          <section className="border-t border-onyx/20 dark:border-concrete/20 pt-12">
            <h2 className="font-ui font-semibold text-[10px] tracking-editorial uppercase text-moss dark:text-moss-bright mb-6">
              Herramientas Relacionadas
            </h2>
            <div className="grid md:grid-cols-2 gap-6">
              {related.map((r) => (
                <Link
                  key={r.slug}
                  to={`/tools/${r.slug}`}
                  className="border border-onyx/20 dark:border-concrete/20 bg-pure dark:bg-dark-surface p-6 hover:border-moss dark:hover:border-moss-bright transition-colors flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="font-mono text-[10px] uppercase text-carbon dark:text-concrete/55">
                      {r.category} · {r.version}
                    </p>
                    <p className="font-serif italic text-2xl text-onyx dark:text-concrete mt-1">
                      {r.name}
                    </p>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-moss dark:text-moss-bright shrink-0" />
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
