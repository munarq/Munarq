import { useState, useRef, type FormEvent } from "react";
import { useCms } from "@/cms/CmsContext";
import { submitCommissionRfp } from "@/lib/api";
import { Check, Loader2, AlertCircle } from "lucide-react";

export function ContactPage({ onOpenBrief }: { onOpenBrief?: () => void }) {
  const { cms } = useCms();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [projectType, setProjectType] = useState("Vivienda Residencial / Casa");
  const [message, setMessage] = useState("");
  const [websiteHp, setWebsiteHp] = useState("");
  const renderedAtRef = useRef<number>(Date.now());

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [refId, setRefId] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      setErrorMsg("Por favor introduce tu nombre y correo electrónico.");
      return;
    }

    setSubmitting(true);
    setErrorMsg("");

    try {
      const res = await submitCommissionRfp({
        typology: projectType,
        areaM2: 350,
        timeline: "Por definir en conversación",
        zone: "A definir",
        tectonicSystem: "A definir",
        environmentalObjective: message.trim() || "Conversación inicial",
        clientName: name.trim(),
        clientEmail: email.trim(),
        clientPhone: phone.trim() || undefined,
        siteLocationNotes: message.trim() || undefined,
        website_hp: websiteHp,
        renderedAt: renderedAtRef.current,
      });

      if (res.ok) {
        setRefId(res.referenceId);
      } else {
        setErrorMsg("Error al enviar la solicitud.");
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "No se pudo establecer comunicación con el estudio."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="pt-24 md:pt-32 pb-24 bg-concrete dark:bg-dark-canvas">
      <div className="max-w-[1600px] mx-auto px-6 md:px-12">
        <header className="border-b border-onyx/20 dark:border-concrete/20 pb-8 mb-14">
          <div className="w-12 h-1 bg-moss dark:bg-moss-bright mb-4" aria-hidden />
          <p className="font-ui font-semibold text-[10px] tracking-editorial uppercase text-moss dark:text-moss-bright mb-3">
            06 — Contact · Encargos & Colaboraciones
          </p>
          <h1 className="font-serif italic font-light text-5xl md:text-7xl text-onyx dark:text-concrete leading-[0.95]">
            Iniciar una conversación.
          </h1>
        </header>

        <div className="grid md:grid-cols-12 gap-10 md:gap-16">
          <div className="md:col-span-5 space-y-8">
            <p className="font-sans text-base leading-relaxed text-onyx/85 dark:text-concrete/80">
              Cada proyecto comienza con una conversación directa sobre el sitio, el programa y
              sus condicionantes climáticas. Una vez agendada la primera reunión, compartimos
              el cuestionario técnico completo.
            </p>

            <dl className="border-t border-onyx/20 dark:border-concrete/20 divide-y divide-onyx/10 dark:divide-concrete/10 text-sm">
              <div className="py-4 flex justify-between gap-4">
                <dt className="font-ui text-[10px] tracking-[0.16em] uppercase text-carbon dark:text-concrete/55">
                  Correo Directo
                </dt>
                <dd className="font-mono text-xs text-onyx dark:text-concrete">
                  <a href={`mailto:${cms.homepage.studioEmail}`} className="hover:text-moss dark:hover:text-moss-bright">
                    {cms.homepage.studioEmail}
                  </a>
                </dd>
              </div>
              <div className="py-4 flex justify-between gap-4">
                <dt className="font-ui text-[10px] tracking-[0.16em] uppercase text-carbon dark:text-concrete/55">
                  Sedes
                </dt>
                <dd className="font-mono text-xs text-onyx dark:text-concrete">
                  {cms.homepage.studioLocation}
                </dd>
              </div>
              <div className="py-4 flex justify-between gap-4 items-center">
                <dt className="font-ui text-[10px] tracking-[0.16em] uppercase text-carbon dark:text-concrete/55">
                  Brief Técnico
                </dt>
                <dd>
                  {onOpenBrief ? (
                    <button
                      type="button"
                      onClick={onOpenBrief}
                      className="font-ui font-semibold text-[10px] tracking-editorial uppercase text-moss dark:text-moss-bright hover:underline cursor-pointer"
                    >
                      Abrir Guía de Proyecto →
                    </button>
                  ) : (
                    <a
                      href="#brief"
                      className="font-ui font-semibold text-[10px] tracking-editorial uppercase text-moss dark:text-moss-bright hover:underline"
                    >
                      Abrir Guía de Proyecto →
                    </a>
                  )}
                </dd>
              </div>
            </dl>
          </div>

          <div className="md:col-span-7 border border-onyx/20 dark:border-concrete/20 bg-pure dark:bg-dark-surface p-6 md:p-10">
            {refId ? (
              <div className="py-8 space-y-6">
                <div className="w-12 h-12 border border-moss dark:border-moss-bright bg-moss/10 flex items-center justify-center text-moss dark:text-moss-bright">
                  <Check className="w-6 h-6" />
                </div>
                <h2 className="font-serif italic text-3xl text-onyx dark:text-concrete">
                  Mensaje recibido en estudio.
                </h2>
                <p className="font-mono text-xs text-onyx dark:text-concrete bg-greige dark:bg-dark-canvas border border-onyx/15 dark:border-concrete/15 px-4 py-3 inline-block">
                  FOLIO: {refId}
                </p>
                <p className="font-sans text-sm text-carbon dark:text-concrete/70 max-w-md">
                  Tu solicitud quedó registrada en nuestra base de datos. Responderemos en menos
                  de 48 horas hábiles.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setRefId("");
                    setName("");
                    setEmail("");
                    setPhone("");
                    setMessage("");
                  }}
                  className="px-5 py-3 border border-onyx/25 dark:border-concrete/25 font-ui font-semibold text-[10px] tracking-editorial uppercase text-onyx dark:text-concrete cursor-pointer"
                >
                  Enviar otra consulta
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="hidden" aria-hidden="true">
                  <input
                    type="text"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    value={websiteHp}
                    onChange={(e) => setWebsiteHp(e.target.value)}
                  />
                </div>

                {errorMsg && (
                  <div className="p-4 border border-red-500/40 bg-red-500/10 text-red-600 dark:text-red-400 font-sans text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="font-ui text-[10px] tracking-[0.14em] uppercase text-carbon dark:text-concrete/60 block mb-2">
                      Nombre completo *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-4 py-3 bg-concrete dark:bg-dark-canvas border border-onyx/20 dark:border-concrete/20 font-sans text-sm text-onyx dark:text-concrete focus:border-moss focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="font-ui text-[10px] tracking-[0.14em] uppercase text-carbon dark:text-concrete/60 block mb-2">
                      Correo electrónico *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-4 py-3 bg-concrete dark:bg-dark-canvas border border-onyx/20 dark:border-concrete/20 font-sans text-sm text-onyx dark:text-concrete focus:border-moss focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="font-ui text-[10px] tracking-[0.14em] uppercase text-carbon dark:text-concrete/60 block mb-2">
                      Naturaleza del encargo
                    </label>
                    <select
                      value={projectType}
                      onChange={(e) => setProjectType(e.target.value)}
                      className="w-full px-4 py-3 bg-concrete dark:bg-dark-canvas border border-onyx/20 dark:border-concrete/20 font-sans text-sm text-onyx dark:text-concrete focus:border-moss focus:outline-none"
                    >
                      <option>Vivienda Residencial / Casa</option>
                      <option>Desarrollo Inmobiliario / Mixto</option>
                      <option>Pabellón / Cultural / Institucional</option>
                      <option>Hospitalidad / Hotel Boutique</option>
                      <option>Consultoría BIM / Cómputo / LCA</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-ui text-[10px] tracking-[0.14em] uppercase text-carbon dark:text-concrete/60 block mb-2">
                      Teléfono (Opcional)
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-4 py-3 bg-concrete dark:bg-dark-canvas border border-onyx/20 dark:border-concrete/20 font-sans text-sm text-onyx dark:text-concrete focus:border-moss focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-ui text-[10px] tracking-[0.14em] uppercase text-carbon dark:text-concrete/60 block mb-2">
                    Cuéntanos sobre el sitio o proyecto
                  </label>
                  <textarea
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Ubicación del terreno, etapa actual o alcance técnico requerido…"
                    className="w-full px-4 py-3 bg-concrete dark:bg-dark-canvas border border-onyx/20 dark:border-concrete/20 font-sans text-sm text-onyx dark:text-concrete focus:border-moss focus:outline-none resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-4 bg-onyx text-concrete dark:bg-moss dark:text-concrete font-ui font-semibold text-[10px] tracking-editorial uppercase hover:bg-moss dark:hover:bg-moss-bright transition-colors disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" /> Registrando consulta…
                    </>
                  ) : (
                    "Enviar Consulta →"
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
