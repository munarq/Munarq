import { useCms } from "@/cms/CmsContext";
import { Link } from "@/core/routing/Router";

interface FooterProps {
  onOpenContact?: () => void;
}

export function Footer({ onOpenContact }: FooterProps) {
  const { cms } = useCms();
  const studioEmail = cms.homepage.studioEmail || "munarq.studio@gmail.com";

  return (
    <footer
      id="contact"
      className="bg-onyx text-concrete border-t border-onyx/20 dark:border-concrete/15 relative"
    >
      {/* ── Pre-Footer CTA Band ─────────────────────────── */}
      <div className="border-b border-concrete/15">
        <div className="max-w-[1600px] mx-auto px-6 md:px-12 py-16 md:py-24 flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div>
            <div className="w-10 h-1 bg-moss-bright mb-4" aria-hidden />
            <span className="font-ui font-semibold text-[10px] tracking-editorial uppercase text-moss-bright block mb-3">
              06 — Contacto & Encargos Directos
            </span>
            <h3 className="font-serif italic font-light text-4xl sm:text-6xl md:text-7xl text-concrete leading-[0.95] text-balance">
              Iniciar una conversación.
            </h3>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            {onOpenContact && (
              <button
                type="button"
                onClick={onOpenContact}
                className="px-8 py-4 bg-concrete text-onyx font-ui font-semibold text-[10px] tracking-editorial uppercase hover:bg-moss-bright hover:text-concrete transition-colors cursor-pointer whitespace-nowrap"
              >
                Abrir Formulario de Contacto →
              </button>
            )}
            <a
              href={`mailto:${studioEmail}`}
              className="px-6 py-4 border border-concrete/20 font-mono text-[10px] tracking-[0.18em] uppercase text-concrete/80 hover:text-concrete hover:border-concrete/50 transition-colors whitespace-nowrap"
            >
              {studioEmail}
            </a>
          </div>
        </div>
      </div>

      <div className="max-w-[1600px] mx-auto px-6 md:px-12 pt-20 pb-8 md:pt-28 md:pb-12">
        <div className="grid md:grid-cols-12 gap-12 md:gap-8 mb-20">
          {/* Columna 1: Brand & Tagline */}
          <div className="md:col-span-5">
            <Link to="/" className="font-serif text-4xl md:text-5xl tracking-wide mb-6 text-concrete block">
              MUNΛRQ
            </Link>
            <p className="font-sans text-sm leading-relaxed text-concrete/70 max-w-sm">
              Arquitectura eco-brutalista, sistemas biofílicos e instrumentos computacionales.
              La web es infraestructura permanente; herramientas e investigación evolucionan de forma modular.
            </p>
          </div>

          {/* Columna 2: Architecture Sections */}
          <div className="md:col-span-3 md:col-start-7">
            <h4 className="font-ui font-semibold text-[10px] tracking-editorial uppercase text-moss-bright mb-6 border-b border-concrete/20 pb-2">
              Plataforma
            </h4>
            <ul className="space-y-3 font-ui text-xs tracking-wider uppercase text-concrete/85">
              <li><Link to="/studio" className="hover:text-moss-bright transition-colors">01 · Estudio</Link></li>
              <li><Link to="/projects" className="hover:text-moss-bright transition-colors">02 · Proyectos</Link></li>
              <li><Link to="/research" className="hover:text-moss-bright transition-colors">03 · Investigación</Link></li>
              <li><Link to="/tools" className="hover:text-moss-bright transition-colors">04 · Herramientas</Link></li>
              <li><Link to="/resources" className="hover:text-moss-bright transition-colors">05 · Recursos</Link></li>
              <li><Link to="/contact" className="hover:text-moss-bright transition-colors">06 · Contacto</Link></li>
            </ul>
          </div>

          {/* Columna 3: Ethos & Administration */}
          <div className="md:col-span-3 md:col-start-10">
            <h4 className="font-ui font-semibold text-[10px] tracking-editorial uppercase text-moss-bright mb-6 border-b border-concrete/20 pb-2">
              Práctica & CMS
            </h4>
            <ul className="space-y-3 font-sans text-sm text-concrete/85">
              <li>Tectónica mineral & masa térmica</li>
              <li>Envolventes biofílicas</li>
              <li>Ingeniería computacional modular</li>
              <li className="pt-2 border-t border-concrete/10">
                <Link
                  to="/admin"
                  className="font-mono text-[10px] tracking-[0.18em] uppercase text-moss-bright hover:underline underline-offset-4"
                >
                  Consola CMS & Registro →
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Línea Inferior */}
        <div className="pt-8 border-t border-concrete/20 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="font-mono text-[9px] tracking-[0.2em] uppercase text-concrete/50">
            © {new Date().getFullYear()} MUNΛRQ. Todos los derechos reservados.
          </p>
          <p className="font-mono text-[9px] tracking-[0.2em] uppercase text-concrete/50 text-center md:text-right">
            Arquitectura · Investigación · Computación · {cms.homepage.studioLocation}
          </p>
        </div>
      </div>
    </footer>
  );
}
