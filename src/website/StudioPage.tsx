import { useCms } from "@/cms/CmsContext";
import { resolveMediaSrc } from "@/core/media/assetMap";
import { Link } from "@/core/routing/Router";
import { Reveal } from "@/components/Reveal";

export function StudioPage({ onOpenContact }: { onOpenContact: () => void }) {
  const { cms } = useCms();
  const concreteSrc = resolveMediaSrc("practice-concrete", cms.media);

  return (
    <div className="pt-24 md:pt-32 pb-24 bg-concrete dark:bg-dark-canvas">
      <div className="max-w-[1600px] mx-auto px-6 md:px-12">
        <header className="border-b border-onyx/20 dark:border-concrete/20 pb-10 mb-16">
          <div className="w-12 h-1 bg-moss dark:bg-moss-bright mb-4" aria-hidden />
          <p className="font-ui font-semibold text-[10px] tracking-editorial uppercase text-moss dark:text-moss-bright mb-3">
            01 — Studio · Práctica, Enfoque & Servicios
          </p>
          <div className="grid md:grid-cols-12 gap-8 items-end">
            <h1 className="md:col-span-8 font-serif font-light text-5xl sm:text-7xl text-onyx dark:text-concrete leading-[0.95] text-balance">
              Un despacho entre la materia mineral{" "}
              <span className="italic text-moss dark:text-moss-bright">y el algoritmo.</span>
            </h1>
            <div className="md:col-span-4 md:text-right font-mono text-[10px] tracking-editorial uppercase text-carbon dark:text-concrete/60 space-y-1">
              <p>Taller Tectónico · {cms.homepage.studioLocation}</p>
              <p className="text-moss dark:text-moss-bright">EN 1995-1-1 · LCA A1–A3</p>
            </div>
          </div>
        </header>

        {/* Práctica + Ficha Canon */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-14 items-start mb-20">
          <div className="md:col-span-7 space-y-6">
            <p className="font-serif font-light text-2xl md:text-4xl leading-[1.2] text-onyx dark:text-concrete">
              {cms.homepage.manifestoHeadline}
            </p>
            <p className="font-sans text-base leading-relaxed text-onyx/90 dark:text-concrete/85">
              MUNΛRQ es un estudio de arquitectura y ecología computacional fundado en 2021.
              Concebimos la edificación como un estrato geológico activo: una corteza mineral que
              responde a la radiación, respira con los vientos dominantes y favorece la sucesión
              vegetal espontánea.
            </p>
            <p className="font-sans text-sm sm:text-base leading-relaxed text-carbon dark:text-concrete/70">
              {cms.homepage.manifestoBody}
            </p>
            <div className="pt-4 flex flex-wrap gap-4">
              <button
                type="button"
                onClick={onOpenContact}
                className="px-6 py-3 bg-onyx text-concrete dark:bg-moss dark:text-concrete font-ui font-semibold text-[10px] tracking-editorial uppercase hover:bg-moss dark:hover:bg-moss-bright transition-colors cursor-pointer"
              >
                Iniciar Conversación →
              </button>
              <Link
                to="/projects"
                className="px-6 py-3 border border-onyx/25 dark:border-concrete/25 font-ui font-semibold text-[10px] tracking-editorial uppercase text-onyx dark:text-concrete hover:border-moss dark:hover:border-moss-bright transition-colors"
              >
                Ver Obras Construidas
              </Link>
            </div>
          </div>

          <div className="md:col-span-5 bg-pure dark:bg-dark-surface border border-onyx/20 dark:border-concrete/20 p-6 sm:p-8">
            <div className="w-12 h-1 bg-moss dark:bg-moss-bright mb-4" aria-hidden />
            <div className="font-ui font-semibold text-[10px] tracking-[0.18em] uppercase text-moss dark:text-moss-bright pb-3 border-b border-onyx/20 dark:border-concrete/20">
              Ficha de Estudio · Canon MUNΛRQ
            </div>
            <dl className="mt-4 text-sm tabular-nums divide-y divide-onyx/10 dark:divide-concrete/10">
              <div className="flex justify-between py-2.5">
                <dt className="font-ui text-[11px] tracking-[0.12em] uppercase text-carbon dark:text-concrete/60">Fundación</dt>
                <dd className="font-ui font-medium text-onyx dark:text-concrete">2021</dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="font-ui text-[11px] tracking-[0.12em] uppercase text-carbon dark:text-concrete/60">Sede</dt>
                <dd className="font-ui font-medium text-onyx dark:text-concrete">{cms.homepage.studioLocation}</dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="font-ui text-[11px] tracking-[0.12em] uppercase text-carbon dark:text-concrete/60">Cartera proyectada</dt>
                <dd className="font-mono text-onyx dark:text-concrete">18,400 m²</dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="font-ui text-[11px] tracking-[0.12em] uppercase text-carbon dark:text-concrete/60">Balance CO₂e objetivo</dt>
                <dd className="font-mono font-bold text-moss dark:text-moss-bright">−450 t / proyecto</dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="font-ui text-[11px] tracking-[0.12em] uppercase text-carbon dark:text-concrete/60">Sistemas</dt>
                <dd className="font-ui text-xs text-onyx dark:text-concrete text-right">CLT · Puzolánico · Tapial</dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Servicios del Estudio */}
        <section className="border-t border-onyx/20 dark:border-concrete/20 pt-16 mb-20">
          <h2 className="font-ui font-semibold text-[11px] tracking-editorial uppercase text-moss dark:text-moss-bright mb-8">
            Alcance de Servicios & Colaboración
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                num: "01",
                title: "Arquitectura de Autor & Obra",
                desc: "Proyecto ejecutivo completo, dirección arquitectónica y especificación de sistemas minerales de baja huella.",
              },
              {
                num: "02",
                title: "Consultoría Bioclimática & LCA",
                desc: "Auditorías NOM-020-ENER, análisis de ciclo de vida A1–A3 y optimización de envolventes para certificación.",
              },
              {
                num: "03",
                title: "Infraestructura BIM & Cómputo",
                desc: "Desarrollo de grafos Dynamo, automatización de cuantificaciones QTO y calculadoras técnicas a medida.",
              },
            ].map((srv) => (
              <div
                key={srv.num}
                className="border border-onyx/20 dark:border-concrete/20 bg-pure dark:bg-dark-surface p-8"
              >
                <span className="font-mono text-xs text-moss dark:text-moss-bright">( {srv.num} )</span>
                <h3 className="mt-4 font-serif italic text-3xl text-onyx dark:text-concrete">
                  {srv.title}
                </h3>
                <p className="mt-3 font-sans text-sm leading-relaxed text-carbon dark:text-concrete/70">
                  {srv.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {concreteSrc && (
          <Reveal className="border border-onyx/20 dark:border-concrete/20 bg-onyx overflow-hidden">
            <div className="group relative w-full aspect-[21/8] overflow-hidden">
              <img
                src={concreteSrc}
                alt="Detalle material de hormigón ciclópeo y musgo"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="px-6 py-3 bg-concrete dark:bg-dark-canvas border-t border-onyx/15 dark:border-concrete/15 flex justify-between text-[10px] font-mono uppercase text-carbon dark:text-concrete/60">
              <span>DOCUMENTO MATERIAL · ENCOFRADO DE HORMIGÓN CICLÓPEO</span>
              <span>VALLE DE BRAVO · COTA 1,840 MSNM</span>
            </div>
          </Reveal>
        )}
      </div>
    </div>
  );
}
