import { useState, useEffect, useRef } from "react";
import { submitCommissionRfp } from "@/lib/api";

export function BriefModal({ onClose }: { onClose: () => void }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    projectName: "",
    biome: "Litoral Béntico",
    crujia: "",
    system: "Madera CLT FSC",
    timeline: "Estándar (6-12 meses)",
    budget: "",
    notes: "",
  });

  const [loading, setLoading] = useState(false);
  const [successData, setSuccessData] = useState<{ ref: string } | null>(null);
  const [error, setError] = useState("");
  const openedAtRef = useRef<number>(Date.now());

  // Bloquear scroll + tecla Escape
  useEffect(() => {
    openedAtRef.current = Date.now();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await submitCommissionRfp({
        clientName: form.name.trim(),
        clientEmail: form.email.trim(),
        typology: form.projectName.trim() || "Brief Confidencial",
        areaM2: 100,
        timeline: form.timeline,
        zone: form.biome,
        tectonicSystem: form.system,
        environmentalObjective: `Presupuesto: ${form.budget || "N/A"} | Crujía: ${form.crujia || "N/A"} | Notas: ${form.notes || "Sin notas"}`,
        website_hp: "",
        renderedAt: Math.min(openedAtRef.current, Date.now() - 2500),
      });

      setSuccessData({ ref: res.referenceId || "MNQ-2026-CONF" });
    } catch {
      setError("Hubo un problema al procesar el brief en el servidor. Por favor, contacta directamente a munarq.studio@gmail.com");
    } finally {
      setLoading(false);
    }
  }

  const mailtoSubject = encodeURIComponent(`Brief Técnico Confidencial [${successData?.ref ?? ""}] — ${form.projectName}`);
  const mailtoBody = encodeURIComponent(
    `Hola MUNΛRQ,\n\nAdjunto copia de mi brief técnico de encargo.\nCódigo de referencia: ${successData?.ref ?? ""}\n\nPromotor: ${form.name}\nEmail: ${form.email}\nProyecto: ${form.projectName}\nBioma: ${form.biome}\nCrujía: ${form.crujia}\nSistema: ${form.system}\nPlazo: ${form.timeline}\nPresupuesto: ${form.budget}\nNotas: ${form.notes}\n\n—\nDocumento Confidencial MUNΛRQ`
  );

  const inputClass =
    "w-full bg-transparent border-b border-onyx/30 dark:border-concrete/30 py-2 font-sans text-sm text-onyx dark:text-concrete focus:outline-none focus:border-moss dark:focus:border-moss-bright transition-colors placeholder:text-carbon/40 dark:placeholder:text-concrete/30";
  const labelClass =
    "block font-ui font-semibold text-[10px] tracking-[0.14em] uppercase text-carbon dark:text-concrete/60 mb-2";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="brief-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-[100] bg-onyx/80 dark:bg-black/90 backdrop-blur-md flex items-start md:items-center justify-center p-4 md:p-8 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl bg-concrete dark:bg-dark-canvas border border-onyx/20 dark:border-concrete/20 my-8 relative"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar documento confidencial"
          className="absolute top-6 right-6 font-ui font-semibold text-[10px] tracking-editorial uppercase text-carbon hover:text-moss dark:text-concrete/60 dark:hover:text-moss-bright transition-colors z-10 cursor-pointer py-1 px-2"
        >
          Cerrar ✕
        </button>

        {successData ? (
          <div className="p-10 md:p-20 text-center">
            <div className="w-16 h-1 bg-moss dark:bg-moss-bright mx-auto mb-10" aria-hidden />
            <h2
              id="brief-modal-title"
              className="font-serif italic text-5xl md:text-6xl text-onyx dark:text-concrete mb-6"
            >
              Brief registrado.
            </h2>
            <p className="font-mono text-xl text-moss dark:text-moss-bright mb-4 tracking-wider tabular-nums">
              {successData.ref}
            </p>
            <p className="font-sans text-sm text-carbon dark:text-concrete/70 max-w-md mx-auto mb-12 leading-relaxed">
              Hemos recibido tu pliego técnico confidencial. Nuestro equipo de arquitectura evaluará los parámetros y te contactará en las próximas 48 horas.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <a
                href={`mailto:munarq.studio@gmail.com?subject=${mailtoSubject}&body=${mailtoBody}`}
                className="inline-flex items-center gap-2 px-8 py-4 border border-onyx/30 dark:border-concrete/30 font-ui font-semibold text-[10px] tracking-editorial uppercase text-onyx dark:text-concrete hover:bg-onyx hover:text-concrete dark:hover:bg-moss dark:hover:text-concrete transition-colors"
              >
                Enviar copia por email →
              </a>
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-4 font-ui text-[10px] tracking-editorial uppercase text-carbon dark:text-concrete/60 hover:text-onyx dark:hover:text-concrete cursor-pointer"
              >
                Cerrar pliego
              </button>
            </div>
          </div>
        ) : (
          <div className="p-8 md:p-14">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-8 h-1 bg-moss dark:bg-moss-bright" aria-hidden />
              <p className="font-ui font-semibold text-[10px] tracking-editorial uppercase text-carbon dark:text-concrete/60">
                Documento Confidencial · Clientes Cualificados
              </p>
            </div>

            <h2
              id="brief-modal-title"
              className="font-serif font-light text-4xl md:text-5xl text-onyx dark:text-concrete leading-[1.05] mb-4"
            >
              Brief Técnico <span className="italic text-moss dark:text-moss-bright">de Encargo</span>.
            </h2>
            <p className="font-sans text-sm text-carbon dark:text-concrete/65 mb-10 max-w-xl">
              Completa los parámetros preliminares de tu proyecto. Esta información nos permitirá preparar el pre-dimensionamiento y el transecto biocultural para nuestra primera sesión de trabajo.
            </p>

            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Fila 1: Datos de contacto */}
              <div className="grid md:grid-cols-2 gap-6 pb-8 border-b border-onyx/15 dark:border-concrete/15">
                <div>
                  <label htmlFor="brief-name" className={labelClass}>
                    Promotor / Nombre
                  </label>
                  <input
                    id="brief-name"
                    required
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="brief-email" className={labelClass}>
                    Email de Contacto
                  </label>
                  <input
                    id="brief-email"
                    required
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Fila 2: Datos técnicos */}
              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div>
                    <label htmlFor="brief-project" className={labelClass}>
                      Nombre o Tipología del Proyecto
                    </label>
                    <input
                      id="brief-project"
                      required
                      type="text"
                      value={form.projectName}
                      onChange={(e) => setForm({ ...form, projectName: e.target.value })}
                      placeholder="Ej. Residencia Litoral / Pabellón"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="brief-biome" className={labelClass}>
                      Bioma / Clima
                    </label>
                    <select
                      id="brief-biome"
                      value={form.biome}
                      onChange={(e) => setForm({ ...form, biome: e.target.value })}
                      className={inputClass}
                    >
                      <option className="bg-concrete dark:bg-dark-canvas text-onyx dark:text-concrete">Litoral Béntico</option>
                      <option className="bg-concrete dark:bg-dark-canvas text-onyx dark:text-concrete">Humedal Estuárico</option>
                      <option className="bg-concrete dark:bg-dark-canvas text-onyx dark:text-concrete">Dosel Subtropical</option>
                      <option className="bg-concrete dark:bg-dark-canvas text-onyx dark:text-concrete">Macizo Alpino</option>
                      <option className="bg-concrete dark:bg-dark-canvas text-onyx dark:text-concrete">Densidad Urbana</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="brief-crujia" className={labelClass}>
                      Crujía o Luz Deseada (m)
                    </label>
                    <input
                      id="brief-crujia"
                      type="text"
                      value={form.crujia}
                      onChange={(e) => setForm({ ...form, crujia: e.target.value })}
                      placeholder="Ej. 6.5 x 8.0 m"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="space-y-6">
                  <div>
                    <label htmlFor="brief-system" className={labelClass}>
                      Sistema Tectónico Preferente
                    </label>
                    <select
                      id="brief-system"
                      value={form.system}
                      onChange={(e) => setForm({ ...form, system: e.target.value })}
                      className={inputClass}
                    >
                      <option className="bg-concrete dark:bg-dark-canvas text-onyx dark:text-concrete">Madera CLT FSC</option>
                      <option className="bg-concrete dark:bg-dark-canvas text-onyx dark:text-concrete">Hormigón Puzolánico</option>
                      <option className="bg-concrete dark:bg-dark-canvas text-onyx dark:text-concrete">Piedra Maciza & Cal</option>
                      <option className="bg-concrete dark:bg-dark-canvas text-onyx dark:text-concrete">Híbrido Acero-Vegetal</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="brief-timeline" className={labelClass}>
                      Plazo de Ejecución Estimado
                    </label>
                    <select
                      id="brief-timeline"
                      value={form.timeline}
                      onChange={(e) => setForm({ ...form, timeline: e.target.value })}
                      className={inputClass}
                    >
                      <option className="bg-concrete dark:bg-dark-canvas text-onyx dark:text-concrete">Urgente (&lt; 6 meses)</option>
                      <option className="bg-concrete dark:bg-dark-canvas text-onyx dark:text-concrete">Estándar (6-12 meses)</option>
                      <option className="bg-concrete dark:bg-dark-canvas text-onyx dark:text-concrete">Plan Director (&gt; 12 meses)</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="brief-budget" className={labelClass}>
                      Presupuesto Estimado (MXN / USD)
                    </label>
                    <input
                      id="brief-budget"
                      type="text"
                      value={form.budget}
                      onChange={(e) => setForm({ ...form, budget: e.target.value })}
                      placeholder="Rango o monto previsto"
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>

              {/* Fila 3: Notas */}
              <div>
                <label htmlFor="brief-notes" className={labelClass}>
                  Objetivos Ecológicos / Notas Adicionales
                </label>
                <textarea
                  id="brief-notes"
                  rows={3}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Requerimientos bioclimáticos, huella de carbono, certificaciones deseadas, o contexto del terreno..."
                  className="w-full bg-transparent border border-onyx/30 dark:border-concrete/30 p-4 font-sans text-sm text-onyx dark:text-concrete focus:outline-none focus:border-moss dark:focus:border-moss-bright resize-none placeholder:text-carbon/40 dark:placeholder:text-concrete/30"
                />
              </div>

              {error && (
                <div role="alert" className="p-3 bg-red-500/10 border border-red-500/30 text-red-700 dark:text-red-400 font-sans text-xs">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 font-ui font-semibold text-[10px] tracking-editorial uppercase bg-onyx text-concrete hover:bg-moss dark:bg-moss dark:text-concrete dark:hover:bg-moss-bright transition-colors disabled:opacity-50 cursor-pointer"
              >
                {loading ? "Registrando Pliego Confidencial…" : "Generar Pliego Confidencial →"}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
