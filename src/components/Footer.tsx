interface FooterProps {
  onOpenContact?: () => void;
  onOpenCommission?: () => void;
}

export function Footer({ onOpenContact, onOpenCommission }: FooterProps) {
  const handleOpen = onOpenContact || onOpenCommission;

  return (
    <footer
      id="contact"
      className="bg-onyx text-concrete border-t border-onyx/20 relative"
    >
      {/* ── Pre-Footer CTA Band (Lenval Inspired) ───────── */}
      <div className="border-b border-concrete/15">
        <div className="max-w-[1600px] mx-auto px-6 md:px-12 py-16 md:py-24 flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div>
            <div className="w-10 h-1 bg-moss-bright mb-4" aria-hidden />
            <span className="font-ui font-semibold text-[10px] tracking-editorial uppercase text-moss-bright block mb-3">
              Contacto & Encargos Directos
            </span>
            <h3 className="font-serif italic font-light text-4xl sm:text-6xl md:text-7xl text-concrete leading-[0.95] text-balance">
              Iniciar una conversación.
            </h3>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            {handleOpen && (
              <button
                type="button"
                onClick={handleOpen}
                className="px-8 py-4 bg-concrete text-onyx font-ui font-semibold text-[10px] tracking-editorial uppercase hover:bg-moss-bright hover:text-concrete transition-colors cursor-pointer"
              >
                Abrir Formulario de Contacto →
              </button>
            )}
            <a
              href="mailto:munarq.studio@gmail.com"
              className="px-6 py-4 border border-concrete/20 font-mono text-[10px] tracking-[0.18em] uppercase text-concrete/80 hover:text-concrete hover:border-concrete/50 transition-colors"
            >
              munarq.studio@gmail.com
            </a>
          </div>
        </div>
      </div>

      <div className="max-w-[1600px] mx-auto px-6 md:px-12 pt-20 pb-8 md:pt-28 md:pb-12">
        {/* ── Grid Principal: Brand + Columns ──────────────── */}
        <div className="grid md:grid-cols-12 gap-12 md:gap-8 mb-20">
          
          {/* Columna 1: Brand & Tagline (5 columnas) */}
          <div className="md:col-span-5">
            <p className="font-serif text-4xl md:text-5xl tracking-wide mb-6 text-concrete">
              MUNΛRQ
            </p>
            
            <p className="font-sans text-sm leading-relaxed text-concrete/70 max-w-sm">
              Eco-brutalism architecture and biophilic design. 
              Regenerating urban-environmental interfaces through systemic concepts.
            </p>
          </div>

          {/* Columna 2: Values (3 columnas, inicia col 7) */}
          <div className="md:col-span-3 md:col-start-7">
            <h4 className="font-ui font-semibold text-[10px] tracking-editorial uppercase text-moss-bright mb-6 border-b border-concrete/20 pb-2">
              Values
            </h4>
            <ul className="space-y-4 font-sans text-sm text-concrete/90">
              <li>Eco-Brutalism</li>
              <li>Biophilic Design</li>
              <li>Layered Architecture</li>
            </ul>
          </div>

          {/* Columna 3: Aesthetic (3 columnas, inicia col 10) */}
          <div className="md:col-span-3 md:col-start-10">
            <h4 className="font-ui font-semibold text-[10px] tracking-editorial uppercase text-moss-bright mb-6 border-b border-concrete/20 pb-2">
              Aesthetic
            </h4>
            <ul className="space-y-4 font-sans text-sm text-concrete/90">
              <li>Organic Futurism</li>
              <li>Textured Deconstruction</li>
              <li>Raw Tactility</li>
            </ul>
          </div>
        </div>

        {/* ── Línea Inferior de Metadatos Tapia ────────────── */}
        <div className="pt-8 border-t border-concrete/20 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="font-mono text-[9px] tracking-[0.2em] uppercase text-concrete/50">
            © {new Date().getFullYear()} MUNΛRQ. All rights reserved.
          </p>
          
          <p className="font-mono text-[9px] tracking-[0.2em] uppercase text-concrete/50 text-center md:text-right">
            Mission Driven Architecture · CDMX & Oaxaca
          </p>
        </div>

      </div>
    </footer>
  );
}
