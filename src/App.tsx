import { lazy, Suspense, useState, useEffect, useCallback } from "react";
import { Navbar } from "./components/Navbar";
import { Hero } from "./components/Hero";
import { SelectedWorks } from "./components/SelectedWorks";
import { Practice } from "./components/Practice";
import { Manifesto } from "./components/Manifesto";
import { ResearchLab } from "./components/ResearchLab";
import { Resources } from "./components/Resources";
import { Footer } from "./components/Footer";
import { useTheme } from "./lib/useTheme";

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

export default function App() {
  const { theme, toggle } = useTheme();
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
    if (window.location.hash === "#contact" || window.location.hash === "#rfp" || window.location.hash === "#commission") {
      history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  }, []);

  const handleCloseBrief = useCallback(() => {
    setIsBriefOpen(false);
    if (window.location.hash === "#brief") {
      history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  }, []);

  return (
    <>
      <Navbar
        theme={theme}
        onToggleTheme={toggle}
        onOpenContact={handleOpenContact}
      />
      <main>
        <Hero onOpenContact={handleOpenContact} />
        <SelectedWorks />
        <Practice onOpenContact={handleOpenContact} />
        <Manifesto />
        <ResearchLab />
        <Resources />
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
