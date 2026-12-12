import { lazy, Suspense, useState, useEffect, useCallback } from "react";
import { useTheme } from "./lib/useTheme";
import { CmsProvider } from "./cms/CmsContext";
import { RouterProvider, Link, useRouter } from "./core/routing/Router";
import { Navbar } from "./core/layout/Navbar";
import { Footer } from "./core/layout/Footer";
import { HomePage } from "./website/HomePage";

const StudioPage = lazy(() =>
  import("./website/StudioPage").then((m) => ({ default: m.StudioPage }))
);
const ProjectsPage = lazy(() =>
  import("./website/ProjectsPage").then((m) => ({ default: m.ProjectsPage }))
);
const ResearchPage = lazy(() =>
  import("./website/ResearchPage").then((m) => ({ default: m.ResearchPage }))
);
const ToolsCatalogPage = lazy(() =>
  import("./website/ToolsCatalogPage").then((m) => ({ default: m.ToolsCatalogPage }))
);
const ResourcesPage = lazy(() =>
  import("./website/ResourcesPage").then((m) => ({ default: m.ResourcesPage }))
);
const ContactPage = lazy(() =>
  import("./website/ContactPage").then((m) => ({ default: m.ContactPage }))
);
const AdminPage = lazy(() =>
  import("./website/AdminPage").then((m) => ({ default: m.AdminPage }))
);

const ProjectBlueprintModal = lazy(() =>
  import("./components/ProjectBlueprintModal").then((m) => ({
    default: m.ProjectBlueprintModal,
  }))
);
const ContactModal = lazy(() =>
  import("./components/ContactModal").then((m) => ({
    default: m.ContactModal,
  }))
);
const BriefModal = lazy(() =>
  import("./components/BriefModal").then((m) => ({
    default: m.BriefModal,
  }))
);

function PlatformShell() {
  const { theme, toggle } = useTheme();
  const { segments } = useRouter();
  const [activeProjectSlug, setActiveProjectSlug] = useState<string | null>(null);
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [isBriefOpen, setIsBriefOpen] = useState(false);

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash && hash.startsWith("#project-")) {
        setActiveProjectSlug(hash.replace("#project-", ""));
        setIsContactOpen(false);
        setIsBriefOpen(false);
      } else if (hash === "#brief") {
        setIsBriefOpen(true);
        setIsContactOpen(false);
        setActiveProjectSlug(null);
      } else if (hash === "#contact" || hash === "#rfp" || hash === "#commission") {
        setIsContactOpen(true);
        setIsBriefOpen(false);
        setActiveProjectSlug(null);
      } else {
        setActiveProjectSlug(null);
        setIsContactOpen(false);
        setIsBriefOpen(false);
      }
    };

    handleHashChange();
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  const handleCloseProjectModal = useCallback(() => {
    setActiveProjectSlug(null);
    if (window.location.hash.startsWith("#project-")) {
      history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  }, []);

  const handleOpenContact = useCallback(() => {
    setActiveProjectSlug(null);
    setIsBriefOpen(false);
    setIsContactOpen(true);
  }, []);

  const handleCloseContact = useCallback(() => {
    setIsContactOpen(false);
    if (
      window.location.hash === "#contact" ||
      window.location.hash === "#rfp" ||
      window.location.hash === "#commission"
    ) {
      history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  }, []);

  const handleCloseBrief = useCallback(() => {
    setIsBriefOpen(false);
    if (window.location.hash === "#brief") {
      history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  }, []);

  const rootSegment = segments[0] ?? "";

  function renderMainRoute() {
    switch (rootSegment) {
      case "":
        return <HomePage onOpenContact={handleOpenContact} />;
      case "studio":
        return <StudioPage onOpenContact={handleOpenContact} />;
      case "projects":
        return <ProjectsPage onOpenContact={handleOpenContact} />;
      case "research":
        return <ResearchPage />;
      case "tools":
        return <ToolsCatalogPage />;
      case "resources":
        return <ResourcesPage />;
      case "contact":
        return <ContactPage onOpenBrief={() => setIsBriefOpen(true)} />;
      case "admin":
        return <AdminPage />;
      default:
        return (
          <div className="pt-36 pb-28 max-w-[1600px] mx-auto px-6 md:px-12">
            <p className="font-mono text-xs uppercase text-moss dark:text-moss-bright mb-3">
              404 · Ruta no encontrada
            </p>
            <h1 className="font-serif italic text-5xl text-onyx dark:text-concrete mb-6">
              Sección fuera de índice.
            </h1>
            <Link
              to="/"
              className="px-6 py-3 bg-onyx text-concrete dark:bg-moss dark:text-concrete font-ui font-semibold text-[10px] tracking-editorial uppercase"
            >
              Volver a Portada →
            </Link>
          </div>
        );
    }
  }

  return (
    <>
      <Navbar
        theme={theme}
        onToggleTheme={toggle}
        onOpenContact={handleOpenContact}
      />
      <main>
        <Suspense
          fallback={
            <div className="min-h-[60vh] flex items-center justify-center pt-24 font-mono text-xs uppercase text-carbon dark:text-concrete/60">
              Cargando módulo…
            </div>
          }
        >
          {renderMainRoute()}
        </Suspense>
      </main>
      <Footer onOpenContact={handleOpenContact} />
      <Suspense fallback={null}>
        {activeProjectSlug && (
          <ProjectBlueprintModal
            projectSlug={activeProjectSlug}
            onClose={handleCloseProjectModal}
          />
        )}
        {isContactOpen && (
          <ContactModal
            isOpen={isContactOpen}
            onClose={handleCloseContact}
          />
        )}
        {isBriefOpen && <BriefModal onClose={handleCloseBrief} />}
      </Suspense>
    </>
  );
}

export default function App() {
  return (
    <RouterProvider>
      <CmsProvider>
        <PlatformShell />
      </CmsProvider>
    </RouterProvider>
  );
}
