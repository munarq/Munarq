/**
 * Standardizes architectural SI notation and carbon reporting labels across
 * stored CMS records without mutating frozen database columns.
 */
export function formatDatumNotation(raw?: string | null): string {
  if (!raw) return "";
  return raw
    .replace(/\bMSNM\b/gi, "m s. n. m.")
    .replace(/(\d+(?:\.\d+)?)\s*M\b/g, "$1 m")
    .replace(/\s{2,}/g, " ")
    .trim();
}

export function formatSpanNotation(raw?: string | null): string {
  if (!raw) return "";
  return raw
    .replace(/(\d+(?:\.\d+)?)\s*M\b/g, "$1 m")
    .replace(/\s{2,}/g, " ")
    .trim();
}

export function formatCarbonNotation(raw?: string | null): string {
  if (!raw) return "";
  return raw
    .replace(/CO₂\s*eq\b/gi, "CO₂e")
    .replace(/CO2\s*eq\b/gi, "CO₂e")
    .replace(/CO₂\/m²/g, "CO₂e/m²")
    .trim();
}

export function getCarbonMethodologyNote(carbonMetric?: string | null): string {
  const normalized = formatCarbonNotation(carbonMetric);
  if (!normalized) {
    return "Evaluación preliminar de ciclo de vida módulos A1–A3 (EN 15804). Cifras proyectadas en etapa de diseño.";
  }
  if (normalized.includes("kWh")) {
    return "Balance energético estimado en modelado solar anual bajo año meteorológico tipo (TMY); sujeto a monitoreo post-ocupación.";
  }
  return "Metodología: comparación preliminar de carbono embebido módulos A1–A3 (EN 15804) frente a estructura convencional equivalente de hormigón armado.";
}
