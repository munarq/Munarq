import { useMemo, useState } from "react";

const WALL_ASSEMBLIES = {
  tapial: { label: "Tapial Basáltico 45 cm", uValue: 0.72, lagHours: 9.4 },
  ciclopeo: { label: "Hormigón Ciclópeo + Corcho 6 cm", uValue: 0.48, lagHours: 8.2 },
  cantera: { label: "Cantera Verde 35 cm + Cámara", uValue: 0.94, lagHours: 7.5 },
  convencional: { label: "Block Hueco Sin Aislamiento", uValue: 2.65, lagHours: 2.1 },
} as const;

const ROOF_ASSEMBLIES = {
  vegetal: { label: "Cubierta Vegetal Rupícola (20 cm)", uValue: 0.34 },
  clt_aislada: { label: "Diafragma CLT + Fibra de Madera", uValue: 0.29 },
  losa_base: { label: "Losa Maciza Convencional", uValue: 1.95 },
} as const;

const CLIMATE_ZONES = {
  valle_mexico: { label: "Valle de México / Altiplano", deltaT: 11.5, solarIrradiance: 410, refBudgetW: 26 },
  oaxaca: { label: "Valles Centrales (Oaxaca)", deltaT: 13.0, solarIrradiance: 475, refBudgetW: 28 },
  litoral: { label: "Litoral Subtropical", deltaT: 9.8, solarIrradiance: 530, refBudgetW: 24 },
} as const;

type WallKey = keyof typeof WALL_ASSEMBLIES;
type RoofKey = keyof typeof ROOF_ASSEMBLIES;
type ClimateKey = keyof typeof CLIMATE_ZONES;

export function EnvelopeThermalCalc() {
  const [wall, setWall] = useState<WallKey>("tapial");
  const [roof, setRoof] = useState<RoofKey>("vegetal");
  const [climate, setClimate] = useState<ClimateKey>("valle_mexico");
  const [wwr, setWwr] = useState(28); // % ventana sobre muro
  const [shgc, setShgc] = useState(0.42);

  const result = useMemo(() => {
    const w = WALL_ASSEMBLIES[wall];
    const r = ROOF_ASSEMBLIES[roof];
    const c = CLIMATE_ZONES[climate];
    const wwrFrac = wwr / 100;
    const windowU = 2.1;

    // Conductive + solar heat gain per m² of facade footprint proxy (NOM-020-ENER style)
    const wallGain = (1 - wwrFrac) * w.uValue * c.deltaT;
    const windowCondGain = wwrFrac * windowU * c.deltaT;
    const windowSolarGain = wwrFrac * shgc * c.solarIrradiance * 0.22;
    const roofGain = r.uValue * c.deltaT * 0.55;

    const totalGainW = wallGain + windowCondGain + windowSolarGain + roofGain;
    const marginPct = ((c.refBudgetW - totalGainW) / c.refBudgetW) * 100;
    const compliant = totalGainW <= c.refBudgetW;

    return {
      totalGainW,
      refBudgetW: c.refBudgetW,
      marginPct,
      compliant,
      lagHours: w.lagHours,
      effectiveWallU: (1 - wwrFrac) * w.uValue + wwrFrac * windowU,
    };
  }, [wall, roof, climate, wwr, shgc]);

  const fillRatio = Math.min(result.totalGainW / (result.refBudgetW * 1.4), 1);

  return (
    <div className="grid md:grid-cols-12 gap-8 md:gap-12">
      <div className="md:col-span-5 border border-onyx/20 dark:border-concrete/20 p-6 md:p-8 bg-pure dark:bg-dark-surface space-y-6">
        <div className="flex items-center justify-between border-b border-onyx/20 dark:border-concrete/20 pb-4">
          <span className="font-ui font-semibold text-[10px] tracking-[0.18em] uppercase text-moss dark:text-moss-bright">
            Parámetros de Envolvente
          </span>
          <span className="font-mono text-[10px] text-carbon dark:text-concrete/50">
            NOM-020-ENER
          </span>
        </div>

        <div>
          <label className="font-ui font-semibold text-[10px] tracking-[0.14em] uppercase text-carbon dark:text-concrete/60 block mb-2">
            Zona Bioclimática
          </label>
          <select
            value={climate}
            onChange={(e) => setClimate(e.target.value as ClimateKey)}
            className="w-full px-3 py-2.5 border border-onyx/20 dark:border-concrete/20 bg-concrete dark:bg-dark-canvas font-sans text-xs text-onyx dark:text-concrete"
          >
            {Object.entries(CLIMATE_ZONES).map(([k, v]) => (
              <option key={k} value={k}>{v.label}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="font-ui font-semibold text-[10px] tracking-[0.14em] uppercase text-carbon dark:text-concrete/60 block mb-2">
            Sistema de Muro Opaco
          </label>
          <select
            value={wall}
            onChange={(e) => setWall(e.target.value as WallKey)}
            className="w-full px-3 py-2.5 border border-onyx/20 dark:border-concrete/20 bg-concrete dark:bg-dark-canvas font-sans text-xs text-onyx dark:text-concrete"
          >
            {Object.entries(WALL_ASSEMBLIES).map(([k, v]) => (
              <option key={k} value={k}>{v.label} (U={v.uValue})</option>
            ))}
          </select>
        </div>

        <div>
          <label className="font-ui font-semibold text-[10px] tracking-[0.14em] uppercase text-carbon dark:text-concrete/60 block mb-2">
            Sistema de Cubierta
          </label>
          <select
            value={roof}
            onChange={(e) => setRoof(e.target.value as RoofKey)}
            className="w-full px-3 py-2.5 border border-onyx/20 dark:border-concrete/20 bg-concrete dark:bg-dark-canvas font-sans text-xs text-onyx dark:text-concrete"
          >
            {Object.entries(ROOF_ASSEMBLIES).map(([k, v]) => (
              <option key={k} value={k}>{v.label} (U={v.uValue})</option>
            ))}
          </select>
        </div>

        <div>
          <div className="flex justify-between mb-2">
            <span className="font-ui font-semibold text-[10px] tracking-[0.14em] uppercase text-carbon dark:text-concrete/60">
              Relación Ventana / Muro (WWR)
            </span>
            <span className="font-mono text-xs text-onyx dark:text-concrete tabular-nums">{wwr}%</span>
          </div>
          <input
            type="range"
            min={10}
            max={75}
            step={1}
            value={wwr}
            onChange={(e) => setWwr(Number(e.target.value))}
            className="w-full accent-moss dark:accent-moss-bright cursor-pointer"
          />
        </div>

        <div>
          <div className="flex justify-between mb-2">
            <span className="font-ui font-semibold text-[10px] tracking-[0.14em] uppercase text-carbon dark:text-concrete/60">
              Coeficiente Solar SHGC (Con Parasol)
            </span>
            <span className="font-mono text-xs text-onyx dark:text-concrete tabular-nums">{shgc.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min={0.18}
            max={0.78}
            step={0.02}
            value={shgc}
            onChange={(e) => setShgc(Number(e.target.value))}
            className="w-full accent-moss dark:accent-moss-bright cursor-pointer"
          />
        </div>
      </div>

      <div className="md:col-span-7 border border-onyx/20 dark:border-concrete/20 p-6 md:p-8 bg-pure dark:bg-dark-surface flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between border-b border-onyx/20 dark:border-concrete/20 pb-4 mb-6">
            <span className="font-ui font-semibold text-[10px] tracking-[0.18em] uppercase text-moss dark:text-moss-bright">
              Balance Higrotérmico de Fachada
            </span>
            <span className="font-mono text-[10px] text-carbon dark:text-concrete/50 tabular-nums">
              Límite Ref: {result.refBudgetW.toFixed(1)} W/m²
            </span>
          </div>

          <div className="border border-onyx/15 dark:border-concrete/15 bg-concrete dark:bg-dark-canvas p-6 mb-6">
            <div className="flex justify-between font-mono text-[10px] uppercase mb-2 tabular-nums">
              <span className="text-carbon dark:text-concrete/60">Ganancia Proyectada vs Edificio Referencia</span>
              <span className={result.compliant ? "text-moss dark:text-moss-bright font-bold" : "text-amber-700 dark:text-amber-400 font-bold"}>
                {result.totalGainW.toFixed(1)} W/m²
              </span>
            </div>
            <div className="relative h-6 border border-onyx/20 dark:border-concrete/20 bg-pure dark:bg-dark-surface overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${result.compliant ? "bg-moss dark:bg-moss-bright" : "bg-amber-600"}`}
                style={{ width: `${Math.round(fillRatio * 100)}%` }}
              />
              <div
                className="absolute top-0 bottom-0 w-px bg-onyx dark:bg-concrete"
                style={{ left: `${Math.round((1 / 1.4) * 100)}%` }}
                title="Umbral normativo NOM-020"
              />
            </div>
            <p className="mt-2 font-mono text-[9px] text-carbon dark:text-concrete/50 uppercase tracking-wider">
              Línea vertical = 100% del presupuesto térmico de referencia (NOM-020-ENER-2011)
            </p>
          </div>
        </div>

        <dl className="border-t border-onyx/20 dark:border-concrete/20 tabular-nums">
          <div className="flex items-baseline justify-between py-3 border-b border-onyx/10 dark:border-concrete/10">
            <dt className="font-ui text-[10px] tracking-[0.14em] uppercase text-carbon dark:text-concrete/60">
              Transmitancia Equivalente (U-eq)
            </dt>
            <dd className="font-mono text-sm text-onyx dark:text-concrete">
              {result.effectiveWallU.toFixed(2)} W/m²·K
            </dd>
          </div>
          <div className="flex items-baseline justify-between py-3 border-b border-onyx/10 dark:border-concrete/10">
            <dt className="font-ui text-[10px] tracking-[0.14em] uppercase text-carbon dark:text-concrete/60">
              Desfase de Inercia Térmica
            </dt>
            <dd className="font-mono text-sm text-onyx dark:text-concrete">
              {result.lagHours.toFixed(1)} horas
            </dd>
          </div>
          <div className="flex items-baseline justify-between py-3 border-b border-onyx/10 dark:border-concrete/10">
            <dt className="font-ui text-[10px] tracking-[0.14em] uppercase text-carbon dark:text-concrete/60">
              Margen vs Referencia
            </dt>
            <dd className={`font-mono text-sm font-semibold ${result.compliant ? "text-moss dark:text-moss-bright" : "text-amber-700 dark:text-amber-400"}`}>
              {result.marginPct >= 0 ? `+${result.marginPct.toFixed(1)}% ahorro` : `${result.marginPct.toFixed(1)}% déficit`}
            </dd>
          </div>
          <div className="flex items-baseline justify-between py-3">
            <dt className="font-ui text-[10px] tracking-[0.14em] uppercase text-carbon dark:text-concrete/60">
              Dictamen Normativo
            </dt>
            <dd className={`font-mono text-xs font-semibold uppercase ${result.compliant ? "text-moss dark:text-moss-bright" : "text-amber-700 dark:text-amber-400"}`}>
              {result.compliant ? "Cumple NOM-020 / Apto LEED v5" : "Excede Ganancia · Reducir WWR o SHGC"}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
