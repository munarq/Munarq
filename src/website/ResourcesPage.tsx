import { useMemo, useState } from "react";
import { useCms } from "@/cms/CmsContext";
import { resolveMediaSrc, sanitizeSafeHref } from "@/core/media/assetMap";
import { Link, useRouter } from "@/core/routing/Router";
import type { ResourceFormat, ResourceItem } from "@/core/types/platform";
import { ArrowLeft } from "lucide-react";

const FORMATS: Array<"ALL" | ResourceFormat> = [
  "ALL",
  "EXCEL",
  "BIM",
  "WEB TOOL",
  "DOCUMENTO",
];

export function ResourcesPage() {
  const { segments } = useRouter();
  const activeSlug = segments[1];

  if (activeSlug) {
    return <ResourceDetailView slug={activeSlug} />;
  }

  return <ResourcesCatalogView />;
}

function ResourcesCatalogView() {
  const { cms } = useCms();
  const [formatFilter, setFormatFilter] = useState<"ALL" | ResourceFormat>("ALL");

  const filtered = useMemo(() => {
    if (formatFilter === "ALL") return cms.resources;
    return cms.resources.filter((r) => r.format === formatFilter);
  }, [cms.resources, formatFilter]);

  return (
    <div className="pt-24 md:pt-32 pb-24 bg-concrete dark:bg-dark-canvas">
      <div className="max-w-[1600px] mx-auto px-6 md:px-12">
        <header className="mb-14 border-b border-onyx/20 dark:border-concrete/20 pb-8">
          <div className="w-10 h-1 bg-moss dark:bg-moss-bright mb-4" aria-hidden />
          <p className="font-ui font-semibold text-[10px] tracking-editorial uppercase text-moss dark:text-moss-bright mb-3">
            05 — Resources · Plantillas & Productos Digitales
          </p>
          <div className="grid md:grid-cols-12 gap-8 items-end">
            <div className="md:col-span-7">
              <h1 className="font-serif font-light text-5xl md:text-7xl text-onyx dark:text-concrete leading-[0.95] text-balance">
                Herramientas técnicas para el{" "}
                <span className="italic text-moss dark:text-moss-bright">
                  despacho contemporáneo
                </span>
                .
              </h1>
            </div>
            <div className="md:col-span-5 flex flex-wrap md:justify-end gap-2">
              {FORMATS.map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setFormatFilter(fmt)}
                  className={`px-3 py-2 font-ui font-semibold text-[10px] tracking-editorial uppercase border transition-colors cursor-pointer whitespace-nowrap ${
                    formatFilter === fmt
                      ? "bg-onyx text-concrete border-onyx dark:bg-moss dark:border-moss"
                      : "border-onyx/20 dark:border-concrete/20 text-carbon dark:text-concrete/70 hover:border-moss"
                  }`}
                >
                  {fmt === "ALL" ? "Todos" : fmt}
                </button>
              ))}
            </div>
          </div>
        </header>

        <div className="border-t border-onyx/20 dark:border-concrete/20">
          {filtered.map((resource, i) => (
            <ResourceRow
              key={resource.slug}
              resource={resource}
              reversed={i % 2 === 1}
              isLast={i === filtered.length - 1}
            />
          ))}
        </div>

        <footer className="mt-12 flex flex-col md:flex-row md:items-center md:justify-between gap-4 pt-8 border-t border-onyx/20 dark:border-concrete/20">
          <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-carbon dark:text-concrete/50">
            Todos los recursos incluyen licencia de uso único · Soporte vía {cms.homepage.studioEmail}
          </p>
          <a
            href={`mailto:${cms.homepage.studioEmail}?subject=Consulta%20recursos%20MUNΛRQ`}
            className="font-ui font-semibold text-[10px] tracking-editorial uppercase text-moss dark:text-moss-bright hover:underline underline-offset-4"
          >
            Consultar licencias extendidas →
          </a>
        </footer>
      </div>
    </div>
  );
}

function ResourceDetailView({ slug }: { slug: string }) {
  const { cms } = useCms();
  const resource = cms.resources.find((r) => r.slug === slug);

  if (!resource) {
    return (
      <div className="pt-32 pb-24 max-w-[1600px] mx-auto px-6 md:px-12">
        <Link
          to="/resources"
          className="inline-flex items-center gap-2 font-ui text-xs tracking-editorial uppercase text-moss dark:text-moss-bright mb-8"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Volver a Recursos
        </Link>
        <p className="font-serif text-3xl text-onyx dark:text-concrete">
          Recurso no encontrado.
        </p>
      </div>
    );
  }

  return (
    <div className="pt-24 md:pt-32 pb-24 bg-concrete dark:bg-dark-canvas">
      <div className="max-w-[1600px] mx-auto px-6 md:px-12">
        <Link
          to="/resources"
          className="inline-flex items-center gap-2 font-ui font-semibold text-[10px] tracking-editorial uppercase text-moss dark:text-moss-bright mb-8 hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> 05 · Catálogo de Recursos
        </Link>
        <ResourceRow resource={resource} reversed={false} isLast={true} />
      </div>
    </div>
  );
}

function ResourceRow({
  resource,
  reversed,
  isLast,
}: {
  resource: ResourceItem;
  reversed: boolean;
  isLast: boolean;
}) {
  const { cms } = useCms();
  const imgSrc = resolveMediaSrc(resource.imageKey, cms.media);
  const safePayLink = sanitizeSafeHref(resource.paymentLink);

  return (
    <article
      className={`grid md:grid-cols-12 gap-8 md:gap-12 py-12 md:py-16 ${
        isLast ? "" : "border-b border-onyx/15 dark:border-concrete/15"
      }`}
    >
      <div className={`md:col-span-6 ${reversed ? "md:order-2 md:col-start-7" : ""}`}>
        <div className="relative w-full aspect-[4/3] overflow-hidden border border-onyx/20 dark:border-concrete/20 bg-pure dark:bg-dark-surface group">
          {imgSrc ? (
            <img
              src={imgSrc}
              alt={resource.title}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 w-full h-full object-cover"
            />
          ) : (
            <FormatSpecimen format={resource.format} version={resource.version} />
          )}
        </div>
      </div>

      <div
        className={`md:col-span-5 flex flex-col ${
          reversed ? "md:order-1 md:col-start-1" : "md:col-start-7"
        }`}
      >
        <div className="flex items-center gap-2.5 mb-4 font-mono text-[10px] tracking-[0.18em] uppercase tabular-nums">
          <span className="text-moss dark:text-moss-bright font-medium">( {resource.index} )</span>
          <span className="text-carbon/40 dark:text-concrete/30" aria-hidden="true">·</span>
          <span className="font-ui font-semibold text-onyx dark:text-concrete">{resource.format}</span>
          <span className="text-carbon/40 dark:text-concrete/30" aria-hidden="true">·</span>
          <span className="text-carbon dark:text-concrete/50">{resource.version}</span>
        </div>

        <Link to={`/resources/${resource.slug}`}>
          <h2 className="font-serif italic font-light text-3xl md:text-4xl leading-tight text-onyx dark:text-concrete hover:text-moss dark:hover:text-moss-bright transition-colors">
            {resource.title}
          </h2>
        </Link>

        <p className="mt-2 font-ui text-[11px] tracking-[0.12em] uppercase text-carbon dark:text-concrete/60">
          {resource.subtitle}
        </p>

        <p className="mt-5 font-sans text-sm leading-relaxed text-onyx/80 dark:text-concrete/70">
          {resource.description}
        </p>

        <dl className="mt-6 space-y-0 border-t border-onyx/15 dark:border-concrete/15 tabular-nums">
          {resource.specs.map((spec) => (
            <div
              key={spec.label}
              className="flex items-baseline justify-between gap-4 py-2 border-b border-onyx/10 dark:border-concrete/10"
            >
              <dt className="font-ui text-[10px] tracking-[0.14em] uppercase text-carbon dark:text-concrete/60 shrink-0">
                {spec.label}
              </dt>
              <dd className="font-ui font-medium text-xs text-onyx dark:text-concrete text-right">
                {spec.value}
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-8 flex items-end justify-between gap-4">
          <div>
            <p className="font-ui font-semibold text-[9px] tracking-[0.18em] uppercase text-moss dark:text-moss-bright mb-1">
              {resource.status === "available" ? "Adquisición" : "Tarifa de lanzamiento"}
            </p>
            <p className="font-mono text-2xl text-onyx dark:text-concrete whitespace-nowrap tabular-nums">
              ${resource.priceMXN.toLocaleString("es-MX")}
              <span className="text-xs text-carbon dark:text-concrete/60 ml-1">MXN</span>
            </p>
          </div>

          {resource.status === "available" && safePayLink ? (
            <a
              href={safePayLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 bg-onyx text-concrete dark:bg-moss dark:text-concrete font-ui font-semibold text-[10px] tracking-editorial uppercase hover:bg-moss dark:hover:bg-moss-bright transition-colors whitespace-nowrap"
            >
              Adquirir →
            </a>
          ) : (
            <a
              href={`mailto:${resource.waitlistEmail || "munarq.studio@gmail.com"}?subject=Lista%20de%20espera%20·%20${encodeURIComponent(resource.title)}`}
              className="inline-flex items-center gap-2 px-5 py-3 border border-onyx/40 dark:border-concrete/40 text-onyx dark:text-concrete font-ui font-semibold text-[10px] tracking-editorial uppercase hover:border-moss hover:text-moss dark:hover:border-moss-bright dark:hover:text-moss-bright transition-colors whitespace-nowrap"
            >
              Lista de espera →
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

function FormatSpecimen({ format, version }: { format: ResourceFormat; version: string }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center p-6 md:p-8">
      <span className="absolute top-3 left-3 font-mono text-[10px] text-carbon/40 dark:text-concrete/25 select-none" aria-hidden>+</span>
      <span className="absolute top-3 right-3 font-mono text-[10px] text-carbon/40 dark:text-concrete/25 select-none" aria-hidden>+</span>
      <span className="absolute bottom-3 left-3 font-mono text-[10px] text-carbon/40 dark:text-concrete/25 select-none" aria-hidden>+</span>
      <svg viewBox="0 0 400 300" className="w-full h-full text-onyx dark:text-concrete" aria-hidden>
        {format === "EXCEL" && (
          <g>
            {["A", "B", "C", "D", "E"].map((c, i) => (
              <text key={c} x={60 + i * 60} y={30} fontSize="9" fontFamily="Space Mono, monospace" fill="currentColor" opacity="0.5" textAnchor="middle">{c}</text>
            ))}
            {Array.from({ length: 9 }).map((_, i) => (
              <line key={`h${i}`} x1="40" y1={40 + i * 24} x2="340" y2={40 + i * 24} stroke="currentColor" strokeOpacity="0.2" strokeWidth="0.5" />
            ))}
            {Array.from({ length: 5 }).map((_, i) => (
              <line key={`v${i}`} x1={40 + i * 60} y1="40" x2={40 + i * 60} y2={40 + 8 * 24} stroke="currentColor" strokeOpacity="0.2" strokeWidth="0.5" />
            ))}
            <rect x={40 + 3 * 60 + 2} y={40 + 6 * 24 + 2} width="56" height="20" className="fill-moss dark:fill-moss-bright" fillOpacity="0.88" />
            <text x="40" y="270" fontSize="8" fontFamily="Space Mono, monospace" fill="currentColor" opacity="0.6">NEC 220.56 · NOM-093-SSA1</text>
          </g>
        )}
        {format === "BIM" && (
          <g>
            <g stroke="currentColor" strokeWidth="0.8" fill="none" opacity="0.9">
              <path d="M 90 140 L 170 100 L 250 140 L 170 180 Z" />
              <path d="M 90 140 L 90 220 L 170 260 L 170 180" />
              <path d="M 170 180 L 250 220 L 250 140" />
            </g>
            <g className="stroke-moss dark:stroke-moss-bright" strokeWidth="1" fill="none">
              <path d="M 262 140 L 302 140" />
            </g>
            <g fontFamily="Space Mono, monospace" fontSize="7.5" fill="currentColor" opacity="0.72">
              <text x="314" y="122" className="fill-moss dark:fill-moss-bright" fontWeight="700">QTO</text>
              <text x="314" y="143">m³  12.4</text>
              <text x="314" y="157">m²  86.2</text>
              <text x="314" y="171">kg  428</text>
            </g>
            <text x="40" y="282" fontSize="8" fontFamily="Space Mono, monospace" fill="currentColor" opacity="0.6">Revit → Dynamo → CSV</text>
          </g>
        )}
        {format === "WEB TOOL" && (
          <g>
            <rect x="40" y="60" width="320" height="180" stroke="currentColor" strokeWidth="1" fill="none" opacity="0.8" />
            <line x1="40" y1="80" x2="360" y2="80" stroke="currentColor" strokeWidth="0.5" opacity="0.5" />
            {[0, 1, 2].map((i) => (
              <g key={i}>
                <line x1="60" y1={105 + i * 40} x2="340" y2={105 + i * 40} stroke="currentColor" strokeWidth="0.5" opacity="0.4" />
                <circle cx={60 + [160, 200, 120][i]} cy={105 + i * 40} r="4" className={i === 1 ? "fill-moss dark:fill-moss-bright" : "fill-current"} />
              </g>
            ))}
            <text x="40" y="265" fontSize="9" fontFamily="Space Mono, monospace" className="fill-moss dark:fill-moss-bright" fontWeight="700">128 pax · OK</text>
            <text x="40" y="282" fontSize="8" fontFamily="Space Mono, monospace" fill="currentColor" opacity="0.5">No server · No DB · Offline</text>
          </g>
        )}
        {format === "DOCUMENTO" && (
          <g>
            <rect x="70" y="55" width="260" height="152" fill="none" stroke="currentColor" strokeWidth="0.8" opacity="0.6" />
            {Array.from({ length: 7 }).map((_, i) => (
              <line key={`h${i}`} x1="80" y1={65 + i * 22} x2="320" y2={65 + i * 22} stroke="currentColor" strokeOpacity="0.2" strokeWidth="0.5" />
            ))}
            <rect x="141" y="88" width="58" height="20" className="fill-moss dark:fill-moss-bright" fillOpacity="0.85" />
            <text x="40" y="270" fontSize="8" fontFamily="Space Mono, monospace" fill="currentColor" opacity="0.6">NOM-020-ENER-2011 · LEED v5</text>
          </g>
        )}
      </svg>
      <span className="absolute bottom-3 right-3 font-mono text-[9px] text-carbon dark:text-concrete/45 tabular-nums">
        {version}
      </span>
    </div>
  );
}
