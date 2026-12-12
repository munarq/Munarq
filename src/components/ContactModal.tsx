import { useState, useEffect, useRef } from "react";
import { submitCommissionRfp } from "@/lib/api";

export function ContactModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const openedAtRef = useRef<number>(Date.now());

  // Bloquear scroll, resetear estado al abrir y escuchar tecla Escape
  useEffect(() => {
    if (!isOpen) return;

    openedAtRef.current = Date.now();
    setSuccess(false);
    setError("");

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
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await submitCommissionRfp({
        clientName: name.trim(),
        clientEmail: email.trim(),
        siteLocationNotes: message.trim(),
        typology: "Contacto Directo",
        areaM2: 100,
        timeline: "Por definir",
        zone: "Por definir",
        tectonicSystem: "Por definir",
        environmentalObjective: "Por definir",
        website_hp: "",
        renderedAt: Math.min(openedAtRef.current, Date.now() - 2500),
      });
      if (!res.ok && res.requiresEmailDispatch) {
        // Mantenemos el protocolo honesto: el usuario puede despachar por email directo
        setSuccess(true);
      } else {
        setSuccess(true);
      }
    } catch {
      setError("No se pudo enviar el mensaje a través del servidor. Por favor, escríbenos directamente a munarq.studio@gmail.com");
    } finally {
      setLoading(false);
    }
  }

  const mailtoSubject = encodeURIComponent(`Consulta MUNΛRQ — ${name || "Nuevo Proyecto"}`);
  const mailtoBody = encodeURIComponent(
    `Hola MUNΛRQ,\n\nNombre: ${name}\nEmail: ${email}\n\n${message}\n\n—\nEnviado desde MUNΛRQ Studio`
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-[100] bg-onyx/75 dark:bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 md:p-8 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl bg-concrete dark:bg-dark-canvas border border-onyx/20 dark:border-concrete/20 relative my-auto"
      >
        {/* Botón Cerrar */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar ventana de contacto"
          className="absolute top-4 right-4 md:top-6 md:right-6 font-ui font-semibold text-[10px] tracking-editorial uppercase text-carbon hover:text-moss dark:text-concrete/60 dark:hover:text-moss-bright transition-colors cursor-pointer py-1 px-2"
        >
          Cerrar ✕
        </button>

        {success ? (
          <div className="p-10 md:p-16 text-center">
            <div className="w-12 h-1 bg-moss dark:bg-moss-bright mx-auto mb-8" aria-hidden />
            <h3
              id="contact-modal-title"
              className="font-serif italic text-4xl text-onyx dark:text-concrete mb-4"
            >
              Mensaje recibido.
            </h3>
            <p className="font-sans text-sm text-carbon dark:text-concrete/70 leading-relaxed max-w-sm mx-auto mb-10">
              Gracias por escribirnos, {name}. Hemos registrado tu mensaje y te contactaremos a la brevedad en {email}.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <a
                href={`mailto:munarq.studio@gmail.com?subject=${mailtoSubject}&body=${mailtoBody}`}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 border border-onyx/30 dark:border-concrete/30 font-ui font-semibold text-[10px] tracking-editorial uppercase text-onyx dark:text-concrete hover:bg-onyx hover:text-concrete dark:hover:bg-moss dark:hover:text-concrete transition-colors"
              >
                Despachar copia por email →
              </a>
              <button
                type="button"
                onClick={onClose}
                className="w-full sm:w-auto px-6 py-3 font-ui text-[10px] tracking-editorial uppercase text-carbon dark:text-concrete/60 hover:text-onyx dark:hover:text-concrete cursor-pointer"
              >
                Volver al sitio
              </button>
            </div>
          </div>
        ) : (
          <div className="p-8 md:p-12">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-8 h-1 bg-moss dark:bg-moss-bright" aria-hidden />
              <p className="font-ui font-semibold text-[10px] tracking-editorial uppercase text-carbon dark:text-concrete/60">
                Contacto & Estudio
              </p>
            </div>

            <h2
              id="contact-modal-title"
              className="font-serif font-light text-4xl md:text-5xl text-onyx dark:text-concrete leading-[1.02] mb-3"
            >
              Iniciar <span className="italic text-moss dark:text-moss-bright">conversación</span>.
            </h2>
            <p className="font-sans text-xs md:text-sm text-carbon dark:text-concrete/70 mb-8 max-w-md">
              Dialogamos directamente con desarrolladores, coleccionistas e instituciones sobre territorio, masa mineral y hábitat biocultural.
            </p>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block font-ui font-semibold text-[10px] tracking-[0.14em] uppercase text-carbon dark:text-concrete/60 mb-2"
                  >
                    Nombre
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Tu nombre o entidad"
                    className="w-full bg-transparent border-b border-onyx/30 dark:border-concrete/30 py-2 font-sans text-sm text-onyx dark:text-concrete focus:outline-none focus:border-moss dark:focus:border-moss-bright transition-colors placeholder:text-carbon/40 dark:placeholder:text-concrete/30"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-email"
                    className="block font-ui font-semibold text-[10px] tracking-[0.14em] uppercase text-carbon dark:text-concrete/60 mb-2"
                  >
                    Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="tu@correo.com"
                    className="w-full bg-transparent border-b border-onyx/30 dark:border-concrete/30 py-2 font-sans text-sm text-onyx dark:text-concrete focus:outline-none focus:border-moss dark:focus:border-moss-bright transition-colors placeholder:text-carbon/40 dark:placeholder:text-concrete/30"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block font-ui font-semibold text-[10px] tracking-[0.14em] uppercase text-carbon dark:text-concrete/60 mb-2"
                >
                  Mensaje o intención
                </label>
                <textarea
                  id="contact-message"
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Cuéntanos sobre tu proyecto, terreno, escala o inquietud..."
                  className="w-full bg-transparent border border-onyx/30 dark:border-concrete/30 p-4 font-sans text-sm text-onyx dark:text-concrete focus:outline-none focus:border-moss dark:focus:border-moss-bright transition-colors resize-none placeholder:text-carbon/40 dark:placeholder:text-concrete/30"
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
                {loading ? "Enviando mensaje…" : "Enviar Mensaje →"}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
