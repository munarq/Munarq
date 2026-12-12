import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { getDefaultCmsBootstrap } from "./seedDefaults";
import { fetchCmsBootstrap } from "./cmsClient";
import type { CmsBootstrapPayload } from "@/core/types/platform";

interface CmsContextValue {
  cms: CmsBootstrapPayload;
  loading: boolean;
  error: string | null;
  refreshCms: () => Promise<void>;
}

const CmsContext = createContext<CmsContextValue | null>(null);

export function CmsProvider({ children }: { children: ReactNode }) {
  const [cms, setCms] = useState<CmsBootstrapPayload>(() =>
    getDefaultCmsBootstrap()
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshCms = useCallback(async () => {
    try {
      setError(null);
      const data = await fetchCmsBootstrap();
      setCms(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error de sincronización CMS");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshCms();
  }, [refreshCms]);

  const value = useMemo(
    () => ({ cms, loading, error, refreshCms }),
    [cms, loading, error, refreshCms]
  );

  return <CmsContext.Provider value={value}>{children}</CmsContext.Provider>;
}

export function useCms(): CmsContextValue {
  const ctx = useContext(CmsContext);
  if (!ctx) {
    throw new Error("useCms must be used inside CmsProvider");
  }
  return ctx;
}
