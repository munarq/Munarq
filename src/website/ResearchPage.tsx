import { useMemo, useState } from "react";
import { useCms } from "@/cms/CmsContext";
import { resolveMediaSrc, sanitizeSafeHref } from "@/core/media/assetMap";
import { Link, useRouter } from "@/core/routing/Router";
import { ArrowLeft, ArrowUpRight } from "lucide-react";

const DISCIPLINES = ["ALL", "MATERIALS", "ECOLOGY", "COMPUTATIONAL", "BIOCLIMATIC"] as const;

export function ResearchPage() {
  const { segments } = useRouter();
  const activeSlug = segments[1];

  if (activeSlug) {
    return <ResearchDetailView slug={activeSlug} />;
  }

  return <ResearchCatalogView />;
}

function ResearchCatalogView() {
  const { cms } = useCms();
  const [filter, setFilter] = useState<string>("ALL");

  const filtered = useMemo(() => {
    if (filter === "ALL") return cms.research;
    return cms.research.filter((r) => r.discipline === filter);
  }, [cms.research, filter]);

  return (
    <div className="pt-24 md:pt-32 pb-24 bg-concrete dark:bg-dark-canvas">
      <div className="max-w-[1600px] mx-auto px-6 md:px-12">
        <header className="border-b border-onyx/20 dark:border-concrete/20 pb-8 mb-12">
          <div className="w-12 h-1 bg-moss dark:bg-moss-bright mb-4" aria-hidden />
          <p className="font-ui font-semibold text-[10px] tracking-editorial uppercase text-moss dark:text-moss-bright mb-3">
            03 — Research · Ecología, Materia & Cómputo
          </p>
          <div className="grid md:grid-cols-12 gap-6 items-end">
            <h1 className="md:col-span-7 font-serif font-light text-5xl md:text-7xl text-onyx dark:text-concrete leading-[0.95]">
              Cuadernos de{" "}
              <span className="italic text-moss dark:text-moss-bright">investigación</span>.
            </h1>
            <div className="md:col-span-5 flex flex-wrap md:justify-end gap-2">
              {DISCIPLINES.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setFilter(d)}
                  className={`px-3 py-2 font-ui font-semibold text-[10px] tracking-editorial uppercase border transition-colors cursor-pointer whitespace-nowrap ${
                    filter === d
                      ? "bg-onyx text-concrete border-onyx dark:bg-moss dark:border-moss"
                      : "border-onyx/20 dark:border-concrete/20 text-carbon dark:text-concrete/70 hover:border-moss"
                  }`}
                >
                  {d === "ALL" ? "Todas" : d}
                </button>
              ))}
            </div>
          </div>
        </header>

        {filtered.length === 0 ? (
          <div className="border border-onyx/20 dark:border-concrete/20 p-12 text-center font-mono text-xs uppercase text-carbon dark:text-concrete/60">
            No hay artículos publicados en esta disciplina.
          </div>
        ) : (
          <div className="divide-y divide-onyx/15 dark:divide-concrete/15 border-t border-b border-onyx/20 dark:border-concrete/20">
            {filtered.map((article) => {
              const imgSrc = resolveMediaSrc(article.imageKey, cms.media);
              return (
                <article key={article.slug} className="py-10 md:py-14 group">
                  <Link
                    to={`/research/${article.slug}`}
                    className="grid md:grid-cols-12 gap-8 items-start"
                  >
                    <div className="md:col-span-3 font-mono text-xs uppercase text-carbon dark:text-concrete/60 space-y-2 tabular-nums">
                      <p className="text-moss dark:text-moss-bright font-semibold">
                        ( {article.index} ) · {article.discipline}
                      </p>
                      <p>{article.publishedDate} · {article.readTime}</p>
                      <p className="text-[10px]">{article.author}</p>
                    </div>
                    <div className="md:col-span-6">
                      <h2 className="font-serif italic font-light text-3xl md:text-4xl text-onyx dark:text-concrete group-hover:text-moss dark:group-hover:text-moss-bright transition-colors leading-tight">
                        {article.title}
                      </h2>
                      <p className="mt-4 font-sans text-sm md:text-base leading-relaxed text-carbon dark:text-concrete/75">
                        {article.summary}
                      </p>
                      <span className="mt-5 inline-flex items-center gap-1 font-ui font-semibold text-[10px] tracking-editorial uppercase text-moss dark:text-moss-bright">
                        Leer documento <ArrowUpRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                    {imgSrc && (
                      <div className="md:col-span-3 border border-onyx/20 dark:border-concrete/20 aspect-[4/3] overflow-hidden">
                        <img
                          src={imgSrc}
                          alt={article.title}
                          loading="lazy"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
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

function ResearchDetailView({ slug }: { slug: string }) {
  const { cms } = useCms();
  const article = cms.research.find((r) => r.slug === slug);

  if (!article) {
    return (
      <div className="pt-32 pb-24 max-w-[1600px] mx-auto px-6 md:px-12">
        <Link
          to="/research"
          className="inline-flex items-center gap-2 font-ui text-xs tracking-editorial uppercase text-moss dark:text-moss-bright mb-8"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Volver a Investigación
        </Link>
        <p className="font-serif text-3xl text-onyx dark:text-concrete">
          Documento de investigación no encontrado.
        </p>
      </div>
    );
  }

  const imgSrc = resolveMediaSrc(article.imageKey, cms.media);
  const safeDocUrl = sanitizeSafeHref(article.documentUrl);

  return (
    <div className="pt-24 md:pt-32 pb-24 bg-concrete dark:bg-dark-canvas">
      <div className="max-w-[1200px] mx-auto px-6 md:px-12">
        <Link
          to="/research"
          className="inline-flex items-center gap-2 font-ui font-semibold text-[10px] tracking-editorial uppercase text-moss dark:text-moss-bright mb-8 hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> 03 · Investigación
        </Link>

        <header className="border-b border-onyx/20 dark:border-concrete/20 pb-8 mb-10">
          <p className="font-mono text-xs uppercase text-carbon dark:text-concrete/60 mb-3 tabular-nums">
            ( {article.index} ) · {article.discipline} · {article.publishedDate} · {article.readTime}
          </p>
          <h1 className="font-serif font-light text-4xl sm:text-6xl text-onyx dark:text-concrete leading-[1.02]">
            {article.title}
          </h1>
          <p className="mt-4 font-mono text-xs uppercase text-moss dark:text-moss-bright">
            {article.author}
          </p>
        </header>

        {imgSrc && (
          <div className="border border-onyx/20 dark:border-concrete/20 aspect-[21/9] overflow-hidden mb-10">
            <img src={imgSrc} alt={article.title} className="w-full h-full object-cover" />
          </div>
        )}

        <div className="space-y-6 font-sans text-base md:text-lg leading-relaxed text-onyx/90 dark:text-concrete/85">
          <p className="font-serif italic text-2xl text-onyx dark:text-concrete">
            {article.summary}
          </p>
          <p className="whitespace-pre-line">{article.body}</p>
        </div>

        {safeDocUrl && (
          <div className="mt-10 pt-8 border-t border-onyx/20 dark:border-concrete/20">
            <a
              href={safeDocUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 bg-onyx text-concrete dark:bg-moss dark:text-concrete font-ui font-semibold text-[10px] tracking-editorial uppercase"
            >
              Descargar Dossier Técnico <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
