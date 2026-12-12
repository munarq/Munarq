import { lazy, Suspense, type ComponentType } from "react";
import type { MunarqModule } from "@/core/types/platform";
import { sanitizeSafeHref } from "@/core/media/assetMap";
import { ArrowUpRight } from "lucide-react";

const StructuralBeamLab = lazy(() =>
  import("./structural/StructuralBeamLab").then((m) => ({
    default: m.StructuralBeamLab,
  }))
);
const EnvelopeThermalCalc = lazy(() =>
  import("./environmental/EnvelopeThermalCalc").then((m) => ({
    default: m.EnvelopeThermalCalc,
  }))
);
const CarbonTransectCalc = lazy(() =>
  import("./computational/CarbonTransectCalc").then((m) => ({
    default: m.CarbonTransectCalc,
  }))
);

export const NATIVE_MODULE_COMPONENTS: Record<string, ComponentType> = {
  "structural-beam-lab": StructuralBeamLab,
  "envelope-thermal-matrix": EnvelopeThermalCalc,
  "carbon-transect-estimator": CarbonTransectCalc,
};

export function HybridModuleRunner({ module }: { module: MunarqModule }) {
  const NativeComponent =
    module.nativeComponentKey &&
    NATIVE_MODULE_COMPONENTS[module.nativeComponentKey];

  if (module.integrationType === "native" && NativeComponent) {
    return (
      <Suspense
        fallback={
          <div className="border border-onyx/20 dark:border-concrete/20 p-12 text-center font-mono text-xs uppercase text-carbon dark:text-concrete/60">
            Inicializando módulo nativo…
          </div>
        }
      >
        <NativeComponent />
      </Suspense>
    );
  }

  const safeUrl = sanitizeSafeHref(module.externalUrl);
  const isCrossOriginHttp = (() => {
    if (!safeUrl || safeUrl.startsWith("/")) return false;
    try {
      const parsed = new URL(safeUrl);
      if (typeof window !== "undefined" && parsed.origin === window.location.origin) {
        return false;
      }
      return parsed.protocol === "https:" || parsed.protocol === "http:";
    } catch {
      return false;
    }
  })();

  if (module.integrationType === "embedded" && safeUrl && isCrossOriginHttp) {
    return (
      <div className="border border-onyx/20 dark:border-concrete/20 bg-pure dark:bg-dark-surface">
        <div className="flex items-center justify-between px-4 py-3 border-b border-onyx/15 dark:border-concrete/15 font-mono text-[10px] uppercase text-carbon dark:text-concrete/60">
          <span>Contenedor aislado (cross-origin sandbox) · {module.version}</span>
          <a
            href={safeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-moss dark:text-moss-bright hover:underline inline-flex items-center gap-1"
          >
            Abrir en ventana independiente <ArrowUpRight className="w-3 h-3" />
          </a>
        </div>
        <iframe
          src={safeUrl}
          title={module.name}
          sandbox="allow-scripts allow-forms"
          referrerPolicy="no-referrer"
          className="w-full h-[72vh] min-h-[520px] bg-concrete dark:bg-dark-canvas"
        />
      </div>
    );
  }

  return (
    <div className="border border-onyx/20 dark:border-concrete/20 bg-pure dark:bg-dark-surface p-8 md:p-12 space-y-6">
      <div className="w-10 h-1 bg-moss dark:bg-moss-bright" aria-hidden />
      <p className="font-ui font-semibold text-[10px] tracking-[0.18em] uppercase text-moss dark:text-moss-bright">
        Módulo Desplegado Independiente · {module.category}
      </p>
      <h3 className="font-serif italic font-light text-3xl md:text-4xl text-onyx dark:text-concrete">
        {module.name}
      </h3>
      <p className="font-sans text-sm md:text-base leading-relaxed text-carbon dark:text-concrete/75 max-w-2xl">
        {module.documentation || module.description}
      </p>
      {safeUrl ? (
        <a
          href={safeUrl}
          target={safeUrl.startsWith("/") ? undefined : "_blank"}
          rel={safeUrl.startsWith("/") ? undefined : "noopener noreferrer"}
          className="inline-flex items-center gap-2 px-6 py-4 bg-onyx text-concrete dark:bg-moss dark:text-concrete font-ui font-semibold text-[10px] tracking-editorial uppercase hover:bg-moss dark:hover:bg-moss-bright transition-colors"
        >
          Ejecutar o descargar módulo <ArrowUpRight className="w-3.5 h-3.5" />
        </a>
      ) : (
        <p className="font-mono text-xs text-carbon dark:text-concrete/50 uppercase">
          Módulo registrado sin endpoint externo asignado. Configúralo en la consola CMS.
        </p>
      )}
    </div>
  );
}
