import { useEffect, useState } from "react";
import { Menu, X, Sun, Moon } from "lucide-react";
import type { Theme } from "@/lib/useTheme";

const LINKS = [
  { href: "#works",     label: "Works"     },
  { href: "#practice",  label: "Practice"  },
  { href: "#manifesto", label: "Manifesto" },
  { href: "#lab",       label: "Research"  },
  { href: "#resources", label: "Recursos"  },
];

export function Navbar({
  theme,
  onToggleTheme,
  onOpenContact,
  onOpenCommission,
}: {
  theme: Theme;
  onToggleTheme: () => void;
  onOpenContact?: () => void;
  onOpenCommission?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const handleOpen = onOpenContact || onOpenCommission;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Over the dark Hero (unscrolled), use crisp Concrete White regardless of light/dark mode.
  const brandClass = scrolled
    ? "text-onyx dark:text-concrete"
    : "text-concrete";

  const linkClass = scrolled
    ? "text-onyx/75 hover:text-moss dark:text-concrete/75 dark:hover:text-moss-bright"
    : "text-concrete/80 hover:text-moss-bright";

  const dividerClass = scrolled
    ? "border-onyx/15 dark:border-concrete/15"
    : "border-concrete/20";

  const actionClass = scrolled
    ? "text-onyx hover:text-moss dark:text-concrete dark:hover:text-moss-bright"
    : "text-concrete hover:text-moss-bright";

  const iconClass = scrolled
    ? "text-onyx/75 hover:text-moss dark:text-concrete/75 dark:hover:text-moss-bright"
    : "text-concrete/80 hover:text-moss-bright";

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-colors duration-300 ${
        scrolled || open
          ? "bg-concrete/90 dark:bg-dark-canvas/90 backdrop-blur-md border-b border-onyx/10 dark:border-concrete/10"
          : "bg-gradient-to-b from-dark-canvas/60 to-transparent border-b border-transparent"
      }`}
    >
      <div className="max-w-[1600px] mx-auto px-6 md:px-12 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Wordmark */}
        <a
          href="#top"
          className={`font-display font-bold text-sm tracking-editorial uppercase whitespace-nowrap shrink-0 transition-colors ${
            open ? "text-onyx dark:text-concrete" : brandClass
          }`}
        >
          MUNΛRQ
        </a>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Navegación principal"
          className="hidden md:flex items-center gap-6 lg:gap-8"
        >
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className={`font-ui text-[11px] tracking-editorial uppercase whitespace-nowrap shrink-0 transition-colors ${linkClass}`}
            >
              {l.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Primary action + theme toggle */}
        <div className="flex items-center gap-3 shrink-0">
          {handleOpen && (
            <div className={`hidden md:flex items-center pr-3 border-r ${dividerClass}`}>
              <button
                type="button"
                onClick={handleOpen}
                className={`font-ui font-semibold text-[10px] tracking-editorial uppercase whitespace-nowrap shrink-0 transition-colors cursor-pointer flex items-center gap-1.5 py-2 ${actionClass}`}
              >
                Contacto <span className="text-moss-bright">→</span>
              </button>
            </div>
          )}
          {handleOpen && (
            <button
              type="button"
              onClick={handleOpen}
              className={`md:hidden px-3 py-1.5 border font-ui font-semibold text-[10px] tracking-wider uppercase whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                scrolled || open
                  ? "border-onyx/20 dark:border-concrete/20 bg-onyx text-concrete dark:bg-moss dark:text-concrete"
                  : "border-concrete/30 bg-concrete/10 text-concrete hover:bg-moss-bright hover:border-moss-bright"
              }`}
            >
              Contacto
            </button>
          )}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === "dark" ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
            className={`p-2 transition-colors cursor-pointer ${
              open ? "text-onyx/80 dark:text-concrete/80" : iconClass
            }`}
          >
            {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={open}
            className={`md:hidden p-2 cursor-pointer transition-colors ${
              open ? "text-onyx dark:text-concrete" : brandClass
            }`}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t border-onyx/10 dark:border-concrete/10 bg-concrete dark:bg-dark-canvas">
          <nav className="px-6 py-6 flex flex-col gap-5" aria-label="Navegación móvil">
            {LINKS.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="font-ui text-xs tracking-editorial uppercase text-onyx dark:text-concrete hover:text-moss dark:hover:text-moss-bright py-1"
              >
                {l.label}
              </a>
            ))}
            {handleOpen && (
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  handleOpen();
                }}
                className="mt-2 py-3 px-4 bg-onyx text-concrete dark:bg-moss dark:text-concrete font-ui font-semibold text-xs tracking-editorial uppercase text-center cursor-pointer hover:bg-moss dark:hover:bg-moss-bright transition-colors"
              >
                Iniciar Conversación →
              </button>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
