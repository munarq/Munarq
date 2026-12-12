import { useEffect, useState } from "react";
import { Menu, X, Sun, Moon } from "lucide-react";
import type { Theme } from "@/lib/useTheme";
import { useCms } from "@/cms/CmsContext";
import { Link, useRouter } from "@/core/routing/Router";

export function Navbar({
  theme,
  onToggleTheme,
  onOpenContact,
}: {
  theme: Theme;
  onToggleTheme: () => void;
  onOpenContact?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { cms } = useCms();
  const { pathname, navigate } = useRouter();

  const isHome = pathname === "/";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const visibleLinks = cms.navigation
    .filter((item) => item.visible)
    .slice()
    .sort((a, b) => a.order - b.order);

  const solidHeader = !isHome || scrolled || open;

  const brandClass = solidHeader
    ? "text-onyx dark:text-concrete"
    : "text-concrete";

  const linkClass = solidHeader
    ? "text-onyx/75 hover:text-moss dark:text-concrete/75 dark:hover:text-moss-bright"
    : "text-concrete/80 hover:text-moss-bright";

  const dividerClass = solidHeader
    ? "border-onyx/15 dark:border-concrete/15"
    : "border-concrete/20";

  const actionClass = solidHeader
    ? "text-onyx hover:text-moss dark:text-concrete dark:hover:text-moss-bright"
    : "text-concrete hover:text-moss-bright";

  const iconClass = solidHeader
    ? "text-onyx/75 hover:text-moss dark:text-concrete/75 dark:hover:text-moss-bright"
    : "text-concrete/80 hover:text-moss-bright";

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-colors duration-300 ${
        solidHeader
          ? "bg-concrete/95 dark:bg-dark-canvas/95 backdrop-blur-md border-b border-onyx/10 dark:border-concrete/10"
          : "bg-gradient-to-b from-dark-canvas/60 to-transparent border-b border-transparent"
      }`}
    >
      <div className="max-w-[1600px] mx-auto px-6 md:px-12 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark */}
        <Link
          to="/"
          className={`font-display font-bold text-sm tracking-editorial uppercase whitespace-nowrap shrink-0 transition-colors ${brandClass}`}
        >
          MUNΛRQ
        </Link>

        {/* Zone 2: Dynamic 4-5 concise single-line navigation links */}
        <nav
          aria-label="Navegación principal"
          className="hidden md:flex items-center gap-6 lg:gap-8"
        >
          {visibleLinks.map((l) => {
            const active =
              pathname === l.path ||
              (l.path !== "/" && pathname.startsWith(`${l.path}/`));
            return (
              <Link
                key={l.id}
                to={l.path}
                className={`font-ui text-[11px] tracking-editorial uppercase whitespace-nowrap shrink-0 transition-colors pb-0.5 border-b ${
                  active
                    ? solidHeader
                      ? "text-moss dark:text-moss-bright border-moss dark:border-moss-bright font-semibold"
                      : "text-moss-bright border-moss-bright font-semibold"
                    : `${linkClass} border-transparent`
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Primary action + theme toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <div className={`hidden md:flex items-center pr-3 border-r ${dividerClass}`}>
            <button
              type="button"
              onClick={() => (onOpenContact ? onOpenContact() : navigate("/contact"))}
              className={`font-ui font-semibold text-[10px] tracking-editorial uppercase whitespace-nowrap shrink-0 transition-colors cursor-pointer flex items-center gap-1.5 py-2 ${actionClass}`}
            >
              Contacto <span className="text-moss-bright">→</span>
            </button>
          </div>
          <button
            type="button"
            onClick={() => (onOpenContact ? onOpenContact() : navigate("/contact"))}
            className={`md:hidden px-3 py-1.5 border font-ui font-semibold text-[10px] tracking-wider uppercase whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              solidHeader
                ? "border-onyx/20 dark:border-concrete/20 bg-onyx text-concrete dark:bg-moss dark:text-concrete"
                : "border-concrete/30 bg-concrete/10 text-concrete hover:bg-moss-bright hover:border-moss-bright"
            }`}
          >
            Contacto
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === "dark" ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
            className={`p-2 transition-colors cursor-pointer ${iconClass}`}
          >
            {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={open}
            className={`md:hidden p-2 cursor-pointer transition-colors ${brandClass}`}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t border-onyx/10 dark:border-concrete/10 bg-concrete dark:bg-dark-canvas">
          <nav className="px-6 py-6 flex flex-col gap-5" aria-label="Navegación móvil">
            {visibleLinks.map((l) => {
              const active =
                pathname === l.path ||
                (l.path !== "/" && pathname.startsWith(`${l.path}/`));
              return (
                <Link
                  key={l.id}
                  to={l.path}
                  onClick={() => setOpen(false)}
                  className={`font-ui text-xs tracking-editorial uppercase py-1 ${
                    active
                      ? "text-moss dark:text-moss-bright font-semibold"
                      : "text-onyx dark:text-concrete hover:text-moss dark:hover:text-moss-bright"
                  }`}
                >
                  {l.label}
                </Link>
              );
            })}
            <Link
              to="/contact"
              onClick={() => setOpen(false)}
              className="font-ui text-xs tracking-editorial uppercase text-onyx dark:text-concrete hover:text-moss dark:hover:text-moss-bright py-1"
            >
              Contacto
            </Link>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                if (onOpenContact) onOpenContact();
                else navigate("/contact");
              }}
              className="mt-2 py-3 px-4 bg-onyx text-concrete dark:bg-moss dark:text-concrete font-ui font-semibold text-xs tracking-editorial uppercase text-center cursor-pointer hover:bg-moss dark:hover:bg-moss-bright transition-colors"
            >
              Iniciar Conversación →
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
