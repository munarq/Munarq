import { useId, useMemo, useState } from "react";
import { analyzeStructure } from "@/lib/api";
import { Reveal } from "./Reveal";
import { MATERIALS, type MaterialKey, calculateStructuralDeflection } from "@/lib/structuralCalc";

interface BiomePreset {
  id: string;
  name: string;
  coords: string;
  material: MaterialKey;
  span: number;
  load: number;
}

const BIOME_PRESETS: BiomePreset[] = [
  { id: "litoral",  name: "Litoral Béntico",   coords: "42.88° N · 9.26° W",   material: "concrete", span: 12, load: 7 },
  { id: "estuario", name: "Humedal Estuárico", coords: "37.25° N · 6.97° W",   material: "stone",    span: 8,  load: 4.5 },
  { id: "dosel",    name: "Dosel Subtropical", coords: "16.87° N · 96.72° W",  material: "timber",   span: 14, load: 3.5 },
  { id: "alpino",   name: "Macizo Alpino",     coords: "19.20° N · 100.13° W", material: "stone",    span: 6,  load: 12 },
];

export function ResearchLab() {
  const [span, setSpan] = useState(8);
  const [load, setLoad] = useState(5);
  const [material, setMaterial] = useState<MaterialKey>("concrete");
  const [activeBiomeId, setActiveBiomeId] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [source, setSource] = useState<"gemini" | "fallback" | "">("");

  const calc = useMemo(() => {
    return calculateStructuralDeflection(span, load, material);
  }, [span, load, material]);

  // Límite normativo de servicio L/300 (EN 1995-1-1 / Eurocódigo)
  const limitMm = (span * 1000) / 300;
  const passesServiceability = calc.deltaMm <= limitMm;

  const norm = Math.min(calc.deltaMm / 30, 1);
  const sag = 6 + norm * 70;
  const limitNorm = Math.min(limitMm / 30, 1);
  const limitSag = 6 + limitNorm * 70;
  const W = 600, H = 200;

  function applyBiomePreset(preset: BiomePreset) {
    setActiveBiomeId(preset.id);
    setMaterial(preset.material);
    setSpan(preset.span);
    setLoad(preset.load);
  }

  async function handleAnalyze() {
    setLoading(true);
    setAnalysis("");
    try {
      const res = await analyzeStructure({
        span,
        load,
        material: MATERIALS[material].label,
        co2: calc.co2,
        deltaMm: calc.deltaMm,
      });
      setAnalysis(res.text);
      setSource(res.source);
    } catch {
      setAnalysis("No se pudo contactar con el motor de análisis. Verifique la conexión con el backend.");
      setSource("fallback");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section
      id="lab"
      className="border-t border-onyx/20 dark:border-concrete/20 bg-concrete dark:bg-dark-canvas"
    >
      <div className="max-w-[1600px] mx-auto px-6 md:px-12 py-24 md:py-40">
        {/* ── Encabezado Tapia ───────────────────────────── */}
        <header className="mb-16 md:mb-24">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-10 h-1 bg-moss dark:bg-moss-bright" aria-hidden />
            <p className="font-ui font-semibold text-[10px] tracking-editorial uppercase text-moss dark:text-moss-bright">
              05 — Research Lab
            </p>
          </div>

          <div className="grid md:grid-cols-12 gap-8 items-end">
            <div className="md:col-span-7">
              <h2 className="font-serif font-light text-5xl md:text-7xl text-onyx dark:text-concrete leading-[0.95] text-balance">
                Motor estructural y{" "}
                <span className="italic text-moss dark:text-moss-bright">
                  transecto biocultural
                </span>
                .
              </h2>
            </div>
            <div className="md:col-span-4 md:col-start-9">
              <p className="font-sans text-sm leading-relaxed text-carbon dark:text-concrete/70">
                Pre-dimensionamiento de secciones bajo Eurocódigo EN 1995-1-1
                y balance de carbono embebido A1–A3. Ajuste los parámetros
                para verificar la flecha elástica frente al límite L/300.
              </p>
            </div>
          </div>
        </header>

        {/* ── Barra compacta de Biomas de Referencia ─────── */}
        <div className="mb-10 border border-onyx/20 dark:border-concrete/20 bg-pure dark:bg-dark-surface p-4 md:p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 mb-4 border-b border-onyx/10 dark:border-concrete/10">
            <span className="font-ui font-semibold text-[10px] tracking-[0.18em] uppercase text-moss dark:text-moss-bright">
              Escenarios de Transecto · Preajustes Climáticos
            </span>
            <span className="font-mono text-[10px] text-carbon dark:text-concrete/50 uppercase tabular-nums">
              {activeBiomeId
                ? BIOME_PRESETS.find((b) => b.id === activeBiomeId)?.coords
                : "Calibración manual activa"}
            </span>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
            {BIOME_PRESETS.map((b) => {
              const selected = activeBiomeId === b.id;
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => applyBiomePreset(b)}
                  className={`p-3 text-left border transition-colors cursor-pointer ${
                    selected
                      ? "bg-onyx text-concrete border-onyx dark:bg-moss dark:border-moss"
                      : "border-onyx/15 dark:border-concrete/15 hover:border-moss dark:hover:border-moss-bright text-onyx dark:text-concrete"
                  }`}
                >
                  <span className={`font-mono text-[9px] block tabular-nums ${selected ? "text-concrete/75" : "text-carbon dark:text-concrete/50"}`}>
                    {b.coords}
                  </span>
                  <span className="font-ui font-semibold text-xs uppercase tracking-wider mt-0.5 block truncate">
                    {b.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* ── Interfaz de cálculo ────────────────────────── */}
        <div className="grid md:grid-cols-12 gap-10 md:gap-16">
          
          {/* Columna Izquierda: Controles (Sliders + Materiales) */}
          <Reveal className="md:col-span-5">
            <div className="border border-onyx/20 dark:border-concrete/20 p-6 md:p-8 bg-pure dark:bg-dark-surface h-full">
              <div className="flex items-center justify-between border-b border-onyx/20 dark:border-concrete/20 pb-4 mb-8">
                <span className="font-ui font-semibold text-[10px] tracking-[0.18em] uppercase text-moss dark:text-moss-bright">
                  Calibración de variables
                </span>
                <span className="font-mono text-[10px] text-carbon dark:text-concrete/50">
                  EN 1995-1-1
                </span>
              </div>

              <div className="space-y-10">
                <Slider
                  label="Luz · span"
                  value={span}
                  min={4}
                  max={16}
                  step={0.5}
                  unit="m"
                  onChange={(v) => {
                    setActiveBiomeId(null);
                    setSpan(v);
                  }}
                />
                <Slider
                  label="Carga · live load"
                  value={load}
                  min={2}
                  max={20}
                  step={0.5}
                  unit="kN/m²"
                  onChange={(v) => {
                    setActiveBiomeId(null);
                    setLoad(v);
                  }}
                />

                <div>
                  <div className="flex justify-between items-baseline mb-3">
                    <p className="font-ui font-semibold text-[10px] tracking-[0.14em] uppercase text-carbon dark:text-concrete/60">
                      Sustrato tectónico
                    </p>
                    <span className="font-mono text-[10px] text-carbon dark:text-concrete/50 uppercase">
                      {MATERIALS[material].code}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {(Object.keys(MATERIALS) as MaterialKey[]).map((k) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => {
                          setActiveBiomeId(null);
                          setMaterial(k);
                        }}
                        className={`px-3 py-3 font-ui font-semibold text-[10px] tracking-editorial uppercase border transition-colors text-left cursor-pointer ${
                          material === k
                            ? "bg-onyx text-concrete border-onyx dark:bg-moss dark:border-moss"
                            : "border-onyx/20 dark:border-concrete/20 text-onyx dark:text-concrete hover:border-moss dark:hover:border-moss-bright"
                        }`}
                      >
                        {MATERIALS[k].label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </Reveal>

          {/* Columna Derecha: Resultados y SVG */}
          <Reveal className="md:col-span-6 md:col-start-7" delay={120}>
            <div className="border border-onyx/20 dark:border-concrete/20 p-6 md:p-8 bg-pure dark:bg-dark-surface flex flex-col h-full">
              
              {/* SVG con retícula Tapia */}
              <div className="relative border border-onyx/10 dark:border-concrete/10 bg-concrete dark:bg-dark-canvas p-4 mb-6">
                {/* Cruces de replanteo */}
                <div className="absolute top-2 left-2 text-carbon/40 dark:text-concrete/20 font-mono text-[10px] pointer-events-none" aria-hidden>+</div>
                <div className="absolute top-2 right-2 text-carbon/40 dark:text-concrete/20 font-mono text-[10px] pointer-events-none" aria-hidden>+</div>
                <div className="absolute bottom-2 left-2 text-carbon/40 dark:text-concrete/20 font-mono text-[10px] pointer-events-none" aria-hidden>+</div>
                <div className="absolute bottom-2 right-2 text-carbon/40 dark:text-concrete/20 font-mono text-[10px] pointer-events-none" aria-hidden>+</div>

                <div className="flex justify-between font-mono text-[9px] tracking-[0.2em] uppercase text-carbon dark:text-concrete/60 mb-2 px-2 tabular-nums">
                  <span>Curva de deflexión</span>
                  <span className="text-moss dark:text-moss-bright">
                    L = {span.toFixed(1)} m
                  </span>
                </div>

                <svg
                  viewBox={`0 0 ${W} ${H}`}
                  className="w-full h-auto"
                  role="img"
                  aria-label={`Diagrama de flecha elástica para luz de ${span} metros y flecha de ${calc.deltaMm.toFixed(1)} milímetros`}
                >
                  {/* Grid */}
                  <pattern id="grid-lab" width="20" height="20" patternUnits="userSpaceOnUse">
                    <path d="M 20 0 L 0 0 0 20" fill="none" stroke="currentColor" strokeOpacity="0.05" strokeWidth="0.5" />
                  </pattern>
                  <rect x="0" y="0" width={W} height={H} fill="url(#grid-lab)" className="text-onyx dark:text-concrete" />
                  
                  {/* Viga recta base */}
                  <line x1={0} y1={40} x2={W} y2={40} stroke="currentColor" strokeOpacity={0.2} className="text-onyx dark:text-concrete" />

                  {/* Umbral normativo L/300 */}
                  <line
                    x1={0}
                    y1={40 + limitSag}
                    x2={W}
                    y2={40 + limitSag}
                    stroke="currentColor"
                    strokeOpacity={0.25}
                    strokeDasharray="4,4"
                    className="text-carbon dark:text-concrete/40"
                  />
                  <text
                    x={W - 10}
                    y={36 + limitSag}
                    textAnchor="end"
                    fontSize="8"
                    fontFamily="Space Mono, monospace"
                    fill="currentColor"
                    className="text-carbon/70 dark:text-concrete/45"
                  >
                    L/300 ({limitMm.toFixed(1)} mm)
                  </text>
                  
                  {/* Curva de deflexión */}
                  <path
                    d={`M 0 40 Q ${W / 2} ${40 + sag * 2}, ${W} 40`}
                    fill="none"
                    strokeWidth={2}
                    className={passesServiceability ? "text-moss dark:text-moss-bright" : "text-amber-700 dark:text-amber-400"}
                    stroke="currentColor"
                  />
                  <circle cx={0} cy={40} r={3} fill="currentColor" className="text-onyx dark:text-concrete" />
                  <circle cx={W} cy={40} r={3} fill="currentColor" className="text-onyx dark:text-concrete" />
                  
                  {/* Cota delta */}
                  <line x1={W/2} y1={40} x2={W/2} y2={40 + sag} stroke="currentColor" strokeWidth="0.75" strokeDasharray="2,2" className="text-carbon dark:text-concrete/50" />
                  <text x={W/2 + 10} y={40 + Math.min(sag, 140)} fontSize="9" fontFamily="Space Mono, monospace" fill="currentColor" className="text-onyx dark:text-concrete/80">
                    δ = {calc.deltaMm.toFixed(1)} mm
                  </text>
                </svg>
              </div>

              {/* Tabla de Métricas Tapia */}
              <dl className="mt-2 border-t border-onyx/20 dark:border-concrete/20 tabular-nums">
                <div className="flex items-baseline justify-between py-3 border-b border-onyx/10 dark:border-concrete/10">
                  <dt className="font-ui text-[10px] tracking-[0.14em] uppercase text-carbon dark:text-concrete/60">
                    Flecha máxima (δ)
                  </dt>
                  <dd className="font-mono text-sm text-onyx dark:text-concrete text-right">
                    {calc.deltaMm.toFixed(1)} <span className="text-[10px] text-carbon dark:text-concrete/50">mm</span>
                  </dd>
                </div>
                <div className="flex items-baseline justify-between py-3 border-b border-onyx/10 dark:border-concrete/10">
                  <dt className="font-ui text-[10px] tracking-[0.14em] uppercase text-carbon dark:text-concrete/60">
                    Canto de sección (h)
                  </dt>
                  <dd className="font-mono text-sm text-onyx dark:text-concrete text-right">
                    {(calc.h * 100).toFixed(0)} <span className="text-[10px] text-carbon dark:text-concrete/50">cm</span>
                  </dd>
                </div>
                <div className="flex items-baseline justify-between py-3 border-b border-onyx/10 dark:border-concrete/10">
                  <dt className="font-ui text-[10px] tracking-[0.14em] uppercase text-carbon dark:text-concrete/60">
                    CO₂ embebido
                  </dt>
                  <dd className="font-mono text-sm text-moss dark:text-moss-bright text-right">
                    {calc.co2.toFixed(0)} <span className="text-[10px] text-carbon dark:text-concrete/50">kg</span>
                  </dd>
                </div>
                <div className="flex items-baseline justify-between py-3">
                  <dt className="font-ui text-[10px] tracking-[0.14em] uppercase text-carbon dark:text-concrete/60">
                    Verificación L/300
                  </dt>
                  <dd
                    className={`font-mono text-xs text-right font-medium ${
                      passesServiceability
                        ? "text-moss dark:text-moss-bright"
                        : "text-amber-700 dark:text-amber-400"
                    }`}
                  >
                    {passesServiceability
                      ? `Admisible (≤ ${limitMm.toFixed(1)} mm)`
                      : `Excede (${limitMm.toFixed(1)} mm) · Aumentar canto`}
                  </dd>
                </div>
              </dl>

              {/* Botón Gemini */}
              <div className="mt-auto pt-6">
                <button
                  type="button"
                  onClick={handleAnalyze}
                  disabled={loading}
                  className="w-full py-4 font-ui font-semibold text-[10px] tracking-editorial uppercase bg-onyx text-concrete dark:bg-moss dark:text-concrete hover:bg-moss dark:hover:bg-moss-bright transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {loading ? "Calculando dictamen…" : "Solicitar Dictamen Biofílico →"}
                </button>
              </div>
            </div>
          </Reveal>
        </div>

        {/* ── Resultado del Dictamen Gemini ───────────────── */}
        {analysis && (
          <Reveal className="mt-8 md:mt-12">
            <div className="border border-onyx/20 dark:border-concrete/20 p-6 md:p-8 bg-greige/40 dark:bg-dark-surface">
              <div className="flex items-center justify-between border-b border-onyx/20 dark:border-concrete/20 pb-4 mb-4">
                <span className="font-ui font-semibold text-[10px] tracking-[0.18em] uppercase text-moss dark:text-moss-bright">
                  Dictamen Estructural Biofílico
                </span>
                <span className="font-mono text-[9px] tracking-editorial uppercase text-carbon dark:text-concrete/50">
                  {source === "gemini" ? "Motor Generativo" : "Cómputo Determinista"}
                </span>
              </div>
              <p className="font-sans text-sm md:text-base leading-relaxed text-onyx dark:text-concrete/85 max-w-4xl">
                {analysis}
              </p>
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
}

// ─── Subcomponentes ────────────────────────────────────────────────────

function Slider({
  label, value, min, max, step, unit, onChange,
}: {
  label: string; value: number; min: number; max: number;
  step: number; unit: string; onChange: (v: number) => void;
}) {
  const inputId = useId();
  return (
    <div>
      <div className="flex items-baseline justify-between mb-3">
        <label
          htmlFor={inputId}
          className="font-ui font-semibold text-[10px] tracking-[0.14em] uppercase text-carbon dark:text-concrete/60 cursor-pointer"
        >
          {label}
        </label>
        <p className="font-mono text-sm text-onyx dark:text-concrete tabular-nums">
          {value.toFixed(1)} <span className="text-[10px] text-carbon dark:text-concrete/50">{unit}</span>
        </p>
      </div>
      <input
        id={inputId}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={`${value.toFixed(1)} ${unit}`}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-moss dark:accent-moss-bright cursor-pointer"
      />
    </div>
  );
}
