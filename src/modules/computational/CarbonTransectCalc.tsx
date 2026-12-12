import { useMemo, useState } from "react";

interface MaterialRow {
  id: string;
  name: string;
  unit: string;
  factorKgPerUnit: number;
  qty: number;
}

const INITIAL_ROWS: MaterialRow[] = [
  { id: "pozzolan", name: "Hormigón puzolánico (40% SCM)", unit: "m³", factorKgPerUnit: 215, qty: 85 },
  { id: "tapial", name: "Tapial compactado local (6% cal)", unit: "m³", factorKgPerUnit: 48, qty: 110 },
  { id: "clt", name: "Madera CLT FSC (secuestro biogénico)", unit: "m³", factorKgPerUnit: -420, qty: 42 },
  { id: "stone", name: "Cantera verde concertada en seco", unit: "m³", factorKgPerUnit: 68, qty: 35 },
  { id: "steel", name: "Acero reciclado S355", unit: "t", factorKgPerUnit: 740, qty: 4.5 },
];

export function CarbonTransectCalc() {
  const [floorArea, setFloorArea] = useState(420);
  const [rows, setRows] = useState<MaterialRow[]>(INITIAL_ROWS);

  const summary = useMemo(() => {
    let grossEmissions = 0;
    let biogenicCapture = 0;

    for (const r of rows) {
      const total = r.qty * r.factorKgPerUnit;
      if (total >= 0) grossEmissions += total;
      else biogenicCapture += Math.abs(total);
    }

    const netKg = grossEmissions - biogenicCapture;
    const intensity = floorArea > 0 ? netKg / floorArea : 0;
    return { grossEmissions, biogenicCapture, netKg, intensity };
  }, [rows, floorArea]);

  function updateQty(id: string, qty: number) {
    setRows((prev) =>
      prev.map((r) => (r.id === id ? { ...r, qty: Math.max(0, qty) } : r))
    );
  }

  function exportCsv() {
    const lines = [
      "Material,Unidad,Cantidad,Factor_kgCO2e,Total_kgCO2e",
      ...rows.map(
        (r) =>
          `"${r.name}",${r.unit},${r.qty},${r.factorKgPerUnit},${(r.qty * r.factorKgPerUnit).toFixed(1)}`
      ),
      `"Balance Neto (m²=${floorArea})",kgCO2e,,,${summary.netKg.toFixed(1)}`,
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "munarq-lca-a1-a3.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-8">
      <div className="grid sm:grid-cols-4 gap-px bg-onyx/20 dark:bg-concrete/20 border border-onyx/20 dark:border-concrete/20 tabular-nums">
        <div className="bg-pure dark:bg-dark-surface p-5">
          <p className="font-ui text-[9px] tracking-[0.16em] uppercase text-carbon dark:text-concrete/60 mb-1">
            Superficie Construida
          </p>
          <div className="flex items-baseline gap-2">
            <input
              type="number"
              min={10}
              max={50000}
              value={floorArea}
              onChange={(e) => setFloorArea(Math.max(10, Number(e.target.value) || 10))}
              className="w-24 font-mono text-xl bg-concrete dark:bg-dark-canvas border border-onyx/20 dark:border-concrete/20 px-2 py-1 text-onyx dark:text-concrete"
            />
            <span className="font-mono text-xs text-carbon dark:text-concrete/50">m²</span>
          </div>
        </div>
        <div className="bg-pure dark:bg-dark-surface p-5">
          <p className="font-ui text-[9px] tracking-[0.16em] uppercase text-carbon dark:text-concrete/60 mb-1">
            Emisiones Brutas A1–A3
          </p>
          <p className="font-mono text-2xl text-onyx dark:text-concrete">
            +{(summary.grossEmissions / 1000).toFixed(1)} <span className="text-xs text-carbon dark:text-concrete/50">t CO₂e</span>
          </p>
        </div>
        <div className="bg-pure dark:bg-dark-surface p-5">
          <p className="font-ui text-[9px] tracking-[0.16em] uppercase text-carbon dark:text-concrete/60 mb-1">
            Secuestro Biogénico
          </p>
          <p className="font-mono text-2xl text-moss dark:text-moss-bright">
            −{(summary.biogenicCapture / 1000).toFixed(1)} <span className="text-xs text-carbon dark:text-concrete/50">t CO₂e</span>
          </p>
        </div>
        <div className="bg-pure dark:bg-dark-surface p-5">
          <p className="font-ui text-[9px] tracking-[0.16em] uppercase text-carbon dark:text-concrete/60 mb-1">
            Intensidad Neta
          </p>
          <p className="font-mono text-2xl text-onyx dark:text-concrete font-semibold">
            {summary.intensity.toFixed(0)} <span className="text-xs text-carbon dark:text-concrete/50">kg/m²</span>
          </p>
        </div>
      </div>

      <div className="border border-onyx/20 dark:border-concrete/20 bg-pure dark:bg-dark-surface overflow-x-auto">
        <table className="w-full text-left border-collapse tabular-nums">
          <thead>
            <tr className="border-b border-onyx/20 dark:border-concrete/20 font-ui text-[10px] tracking-[0.16em] uppercase text-carbon dark:text-concrete/60">
              <th className="p-4">Sistema / Material</th>
              <th className="p-4 text-right">Factor (kg/u)</th>
              <th className="p-4 text-right">Volumen / Masa</th>
              <th className="p-4 text-right">Balance (kg CO₂e)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-onyx/10 dark:divide-concrete/10">
            {rows.map((r) => {
              const total = r.qty * r.factorKgPerUnit;
              return (
                <tr key={r.id}>
                  <td className="p-4 font-sans text-sm text-onyx dark:text-concrete">
                    {r.name}
                  </td>
                  <td className="p-4 font-mono text-xs text-right text-carbon dark:text-concrete/60">
                    {r.factorKgPerUnit > 0 ? `+${r.factorKgPerUnit}` : r.factorKgPerUnit} / {r.unit}
                  </td>
                  <td className="p-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      <input
                        type="number"
                        min={0}
                        step={1}
                        value={r.qty}
                        onChange={(e) => updateQty(r.id, Number(e.target.value) || 0)}
                        className="w-24 px-2 py-1 text-right font-mono text-xs border border-onyx/20 dark:border-concrete/20 bg-concrete dark:bg-dark-canvas text-onyx dark:text-concrete"
                      />
                      <span className="font-mono text-[10px] text-carbon dark:text-concrete/50 w-6 text-left">
                        {r.unit}
                      </span>
                    </div>
                  </td>
                  <td
                    className={`p-4 font-mono text-xs text-right font-semibold ${
                      total < 0
                        ? "text-moss dark:text-moss-bright"
                        : "text-onyx dark:text-concrete"
                    }`}
                  >
                    {total >= 0 ? `+${total.toFixed(0)}` : total.toFixed(0)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="font-mono text-[10px] tracking-[0.16em] uppercase text-carbon dark:text-concrete/60">
          Referencia regional hormigón convencional: ~420 kg CO₂e/m²
        </p>
        <button
          type="button"
          onClick={exportCsv}
          className="px-6 py-3 bg-onyx text-concrete dark:bg-moss dark:text-concrete font-ui font-semibold text-[10px] tracking-editorial uppercase hover:bg-moss dark:hover:bg-moss-bright transition-colors cursor-pointer"
        >
          Exportar Matriz CSV →
        </button>
      </div>
    </div>
  );
}
