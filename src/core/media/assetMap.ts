import heroTectonicImg from "@/assets/images/hero_tectonic_monolith_1796460610012.jpg";
import casaEstratoImg from "@/assets/images/casa_estrato_valle_1796460609807.jpg";
import pabellonMineralImg from "@/assets/images/pabellon_mineral_oaxaca_1796460610715.jpg";
import invernaderoUrbanoImg from "@/assets/images/invernadero_urbano_cdmx_1796460610935.jpg";
import practiceConcreteImg from "@/assets/images/practice_concrete_detail_1796460611190.jpg";
import type { MediaAssetItem } from "@/core/types/platform";

export const LOCAL_ASSET_MAP: Record<string, string> = {
  "hero-monolith": heroTectonicImg,
  "asset:hero-monolith": heroTectonicImg,
  "casa-estrato": casaEstratoImg,
  "asset:casa-estrato": casaEstratoImg,
  "pabellon-mineral": pabellonMineralImg,
  "asset:pabellon-mineral": pabellonMineralImg,
  "invernadero-urbano": invernaderoUrbanoImg,
  "asset:invernadero-urbano": invernaderoUrbanoImg,
  "practice-concrete": practiceConcreteImg,
  "asset:practice-concrete": practiceConcreteImg,
};

export function sanitizeSafeHref(url?: string | null): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
  } catch {
    return null;
  }
  return null;
}

export function resolveMediaSrc(
  imageKeyOrUrl?: string | null,
  mediaRegistry: MediaAssetItem[] = []
): string | null {
  if (!imageKeyOrUrl) return null;
  const key = imageKeyOrUrl.trim();
  if (!key) return null;

  if (LOCAL_ASSET_MAP[key]) {
    return LOCAL_ASSET_MAP[key];
  }

  const matched = mediaRegistry.find((m) => m.key === key);
  if (matched) {
    if (LOCAL_ASSET_MAP[matched.url]) return LOCAL_ASSET_MAP[matched.url];
    const safeFromRegistry = sanitizeSafeHref(matched.url);
    if (safeFromRegistry) return safeFromRegistry;
  }

  return sanitizeSafeHref(key);
}
