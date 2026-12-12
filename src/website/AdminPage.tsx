import { useEffect, useState, type FormEvent } from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import { auth, logOut, signInWithGoogle } from "@/lib/firebase";
import {
  adminApi,
  fetchAdminCms,
  fetchAdminMe,
  type AdminCmsPayload,
  type AdminProfileResponse,
} from "@/cms/cmsClient";
import { useCms } from "@/cms/CmsContext";
import type {
  HomepageSettings,
  MediaAssetItem,
  ModuleCategory,
  ModuleIntegrationType,
  ModuleStatus,
  MunarqModule,
  NavItemConfig,
  ProjectItem,
  ResearchArticle,
  ResearchDiscipline,
  ResourceFormat,
  ResourceItem,
  ResourceStatus,
} from "@/core/types/platform";
import { Check, Loader2, LogOut, Plus, ShieldCheck, Trash2 } from "lucide-react";

type AdminTab =
  | "tools"
  | "projects"
  | "research"
  | "resources"
  | "media"
  | "navigation"
  | "leads";

export function AdminPage() {
  const { refreshCms } = useCms();
  const [fbUser, setFbUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [profile, setProfile] = useState<AdminProfileResponse | null>(null);
  const [cmsData, setCmsData] = useState<AdminCmsPayload | null>(null);
  const [tab, setTab] = useState<AdminTab>("tools");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setFbUser(u);
      if (!u) {
        setProfile(null);
        setCmsData(null);
        setAuthReady(true);
        return;
      }
      try {
        const me = await fetchAdminMe();
        setProfile(me);
        if (me.isAdmin) {
          const data = await fetchAdminCms();
          setCmsData(data);
        }
      } catch (err) {
        setFeedback({
          type: "err",
          text: err instanceof Error ? err.message : "Error de autenticación",
        });
      } finally {
        setAuthReady(true);
      }
    });
    return () => unsub();
  }, []);

  async function reloadAll() {
    setBusy(true);
    try {
      const [data] = await Promise.all([fetchAdminCms(), refreshCms()]);
      setCmsData(data);
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "No se pudo recargar el catálogo",
      });
    } finally {
      setBusy(false);
    }
  }

  function notify(type: "ok" | "err", text: string) {
    setFeedback({ type, text });
  }

  if (!authReady) {
    return (
      <div className="pt-32 pb-24 min-h-screen bg-concrete dark:bg-dark-canvas flex items-center justify-center">
        <p className="font-mono text-xs uppercase text-carbon dark:text-concrete/60">
          Verificando credenciales…
        </p>
      </div>
    );
  }

  if (!fbUser) {
    return (
      <div className="pt-32 pb-24 min-h-screen bg-concrete dark:bg-dark-canvas">
        <div className="max-w-lg mx-auto px-6">
          <div className="border border-onyx/20 dark:border-concrete/20 bg-pure dark:bg-dark-surface p-8 md:p-10 space-y-6">
            <div className="w-10 h-1 bg-moss dark:bg-moss-bright" aria-hidden />
            <p className="font-ui font-semibold text-[10px] tracking-editorial uppercase text-moss dark:text-moss-bright">
              CMS & Registro Modular · Acceso Restringido
            </p>
            <h1 className="font-serif italic font-light text-4xl text-onyx dark:text-concrete">
              Administración MUNΛRQ
            </h1>
            <p className="font-sans text-sm leading-relaxed text-carbon dark:text-concrete/70">
              Inicia sesión con tu cuenta de Google autorizada para gestionar proyectos,
              artículos de investigación, herramientas del registro, productos y navegación.
            </p>
            {feedback && (
              <p className="p-3 border border-red-500/40 bg-red-500/10 text-xs text-red-600 dark:text-red-400">
                {feedback.text}
              </p>
            )}
            <button
              type="button"
              onClick={() => signInWithGoogle().catch((e) => notify("err", e.message))}
              className="w-full py-4 bg-onyx text-concrete dark:bg-moss dark:text-concrete font-ui font-semibold text-[10px] tracking-editorial uppercase hover:bg-moss dark:hover:bg-moss-bright transition-colors cursor-pointer"
            >
              Continuar con Google →
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!profile?.isAdmin) {
    return (
      <div className="pt-32 pb-24 min-h-screen bg-concrete dark:bg-dark-canvas">
        <div className="max-w-lg mx-auto px-6">
          <div className="border border-onyx/20 dark:border-concrete/20 bg-pure dark:bg-dark-surface p-8 space-y-5">
            <p className="font-mono text-xs uppercase text-amber-700 dark:text-amber-400">
              Acceso denegado
            </p>
            <h1 className="font-serif text-3xl text-onyx dark:text-concrete">
              Cuenta sin privilegios de estudio
            </h1>
            <p className="font-sans text-sm text-carbon dark:text-concrete/70">
              Sesión iniciada como <span className="font-mono">{fbUser.email}</span>. Solo las
              cuentas autorizadas en <span className="font-mono">ADMIN_EMAILS</span> pueden
              modificar el contenido de la plataforma.
            </p>
            <button
              type="button"
              onClick={() => logOut()}
              className="px-5 py-3 border border-onyx/25 dark:border-concrete/25 font-ui font-semibold text-[10px] tracking-editorial uppercase text-onyx dark:text-concrete cursor-pointer"
            >
              Cerrar sesión
            </button>
          </div>
        </div>
      </div>
    );
  }

  const tabs: { id: AdminTab; label: string; count?: number }[] = [
    { id: "tools", label: "Herramientas", count: cmsData?.modules.length },
    { id: "projects", label: "Proyectos", count: cmsData?.projects.length },
    { id: "research", label: "Research", count: cmsData?.research.length },
    { id: "resources", label: "Recursos", count: cmsData?.resources.length },
    { id: "media", label: "Media", count: cmsData?.media.length },
    { id: "navigation", label: "Nav & Portada" },
    { id: "leads", label: "Leads RFP", count: cmsData?.leads.length },
  ];

  return (
    <div className="pt-24 pb-24 min-h-screen bg-concrete dark:bg-dark-canvas">
      <div className="max-w-[1600px] mx-auto px-6 md:px-12">
        {/* Top bar */}
        <header className="border-b border-onyx/20 dark:border-concrete/20 pb-6 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 font-mono text-[10px] uppercase text-moss dark:text-moss-bright mb-2">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>CMS & Registro Modular · {profile.user.email}</span>
            </div>
            <h1 className="font-serif italic font-light text-4xl md:text-5xl text-onyx dark:text-concrete">
              Consola de Plataforma
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={reloadAll}
              disabled={busy}
              className="px-4 py-2.5 border border-onyx/25 dark:border-concrete/25 font-ui font-semibold text-[10px] tracking-editorial uppercase text-onyx dark:text-concrete hover:border-moss cursor-pointer"
            >
              {busy ? "Sincronizando…" : "Sincronizar"}
            </button>
            <button
              type="button"
              onClick={() => logOut()}
              className="px-4 py-2.5 bg-onyx text-concrete dark:bg-dark-surface dark:border dark:border-concrete/20 font-ui font-semibold text-[10px] tracking-editorial uppercase inline-flex items-center gap-2 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" /> Salir
            </button>
          </div>
        </header>

        {feedback && (
          <div
            className={`mb-6 p-4 border text-xs font-sans flex items-center justify-between ${
              feedback.type === "ok"
                ? "border-moss/40 bg-moss/10 text-onyx dark:text-concrete"
                : "border-red-500/40 bg-red-500/10 text-red-700 dark:text-red-400"
            }`}
          >
            <span className="flex items-center gap-2">
              {feedback.type === "ok" && <Check className="w-4 h-4 text-moss dark:text-moss-bright" />}
              {feedback.text}
            </span>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              className="font-mono text-[10px] uppercase opacity-70 hover:opacity-100 cursor-pointer"
            >
              Cerrar
            </button>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-onyx/20 dark:border-concrete/20 pb-4 mb-8">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-4 py-2.5 font-ui font-semibold text-[10px] tracking-editorial uppercase border transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                tab === t.id
                  ? "bg-onyx text-concrete border-onyx dark:bg-moss dark:border-moss"
                  : "border-onyx/20 dark:border-concrete/20 text-carbon dark:text-concrete/70 hover:border-moss"
              }`}
            >
              {t.label}
              {typeof t.count === "number" ? ` (${t.count})` : ""}
            </button>
          ))}
        </div>

        {!cmsData ? (
          <div className="p-12 border border-onyx/20 dark:border-concrete/20 text-center font-mono text-xs uppercase text-carbon dark:text-concrete/60">
            Cargando colecciones…
          </div>
        ) : (
          <>
            {tab === "tools" && (
              <ToolsManager modules={cmsData.modules} onChanged={reloadAll} notify={notify} />
            )}
            {tab === "projects" && (
              <ProjectsManager projects={cmsData.projects} onChanged={reloadAll} notify={notify} />
            )}
            {tab === "research" && (
              <ResearchManager articles={cmsData.research} onChanged={reloadAll} notify={notify} />
            )}
            {tab === "resources" && (
              <ResourcesManager resources={cmsData.resources} onChanged={reloadAll} notify={notify} />
            )}
            {tab === "media" && (
              <MediaManager media={cmsData.media} onChanged={reloadAll} notify={notify} />
            )}
            {tab === "navigation" && (
              <SettingsManager
                navigation={cmsData.navigation}
                homepage={cmsData.homepage}
                onChanged={reloadAll}
                notify={notify}
              />
            )}
            {tab === "leads" && (
              <LeadsManager leads={cmsData.leads} onChanged={reloadAll} notify={notify} />
            )}
          </>
        )}
      </div>
    </div>
  );
}

/* ── 1. TOOLS REGISTRY MANAGER ────────────────────────────────────────── */

function ToolsManager({
  modules,
  onChanged,
  notify,
}: {
  modules: MunarqModule[];
  onChanged: () => Promise<void>;
  notify: (t: "ok" | "err", m: string) => void;
}) {
  const emptyMod: MunarqModule = {
    id: "",
    slug: "",
    name: "",
    description: "",
    category: "STRUCTURAL",
    version: "v1.0.0",
    status: "DRAFT",
    thumbnail: "practice-concrete",
    route: "/tools/",
    integrationType: "embedded",
    nativeComponentKey: "",
    externalUrl: "",
    compatibility: ["Web"],
    documentation: "",
    releaseDate: new Date().toISOString().slice(0, 10),
    featured: true,
    sortOrder: modules.length + 1,
  };

  const [form, setForm] = useState<MunarqModule>(modules[0] ?? emptyMod);
  const [compatText, setCompatText] = useState((modules[0]?.compatibility ?? []).join(", "));
  const [saving, setSaving] = useState(false);

  function selectItem(m: MunarqModule) {
    setForm(m);
    setCompatText((m.compatibility ?? []).join(", "));
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload: MunarqModule = {
        ...form,
        compatibility: compatText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      };
      await adminApi.saveModule(payload);
      await onChanged();
      notify("ok", `Módulo "${form.name}" guardado en el registro.`);
    } catch (err) {
      notify("err", err instanceof Error ? err.message : "Error al guardar módulo");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(slug: string) {
    setSaving(true);
    try {
      await adminApi.deleteModule(slug);
      await onChanged();
      setForm(emptyMod);
      setCompatText("");
      notify("ok", `Módulo "${slug}" eliminado.`);
    } catch (err) {
      notify("err", err instanceof Error ? err.message : "Error al eliminar");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid lg:grid-cols-12 gap-8">
      <div className="lg:col-span-5 border border-onyx/20 dark:border-concrete/20 bg-pure dark:bg-dark-surface">
        <div className="p-4 border-b border-onyx/15 dark:border-concrete/15 flex items-center justify-between">
          <span className="font-ui font-semibold text-[10px] tracking-editorial uppercase text-moss dark:text-moss-bright">
            Módulos Registrados
          </span>
          <button
            type="button"
            onClick={() => {
              setForm(emptyMod);
              setCompatText("Web");
            }}
            className="inline-flex items-center gap-1 font-ui font-semibold text-[10px] uppercase text-onyx dark:text-concrete hover:text-moss cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Nuevo Módulo
          </button>
        </div>
        <div className="divide-y divide-onyx/10 dark:divide-concrete/10">
          {modules.map((m) => (
            <button
              key={m.slug}
              type="button"
              onClick={() => selectItem(m)}
              className={`w-full text-left p-4 transition-colors cursor-pointer ${
                form.slug === m.slug
                  ? "bg-greige/60 dark:bg-dark-canvas"
                  : "hover:bg-concrete dark:hover:bg-dark-canvas/50"
              }`}
            >
              <div className="flex justify-between font-mono text-[10px] uppercase text-carbon dark:text-concrete/60 tabular-nums">
                <span>{m.category} · {m.version}</span>
                <span className="text-moss dark:text-moss-bright font-semibold">{m.status}</span>
              </div>
              <p className="font-serif italic text-xl text-onyx dark:text-concrete mt-1">
                {m.name}
              </p>
              <p className="font-mono text-[10px] text-carbon dark:text-concrete/50 mt-0.5">
                {m.integrationType} · /tools/{m.slug}
              </p>
            </button>
          ))}
        </div>
      </div>

      <form
        onSubmit={handleSave}
        className="lg:col-span-7 border border-onyx/20 dark:border-concrete/20 bg-pure dark:bg-dark-surface p-6 md:p-8 space-y-5"
      >
        <div className="flex items-center justify-between border-b border-onyx/15 dark:border-concrete/15 pb-4">
          <h2 className="font-serif italic text-2xl text-onyx dark:text-concrete">
            {form.slug ? `Editar: ${form.slug}` : "Registrar Nuevo Módulo"}
          </h2>
          {form.slug && (
            <button
              type="button"
              onClick={() => handleDelete(form.slug)}
              className="text-red-600 dark:text-red-400 font-mono text-[10px] uppercase inline-flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" /> Eliminar
            </button>
          )}
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Slug (URL)">
            <input
              type="text"
              required
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              placeholder="dynamo-rebar-audit"
              className={INPUT_CLS}
            />
          </Field>
          <Field label="Nombre del Módulo">
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className={INPUT_CLS}
            />
          </Field>
        </div>

        <div className="grid sm:grid-cols-4 gap-4">
          <Field label="Categoría">
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value as ModuleCategory })}
              className={INPUT_CLS}
            >
              <option value="STRUCTURAL">STRUCTURAL</option>
              <option value="ENVIRONMENTAL">ENVIRONMENTAL</option>
              <option value="COMPUTATIONAL">COMPUTATIONAL</option>
              <option value="BIM">BIM</option>
            </select>
          </Field>
          <Field label="Estado">
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value as ModuleStatus })}
              className={INPUT_CLS}
            >
              <option value="DRAFT">DRAFT</option>
              <option value="BETA">BETA</option>
              <option value="PUBLISHED">PUBLISHED</option>
              <option value="ARCHIVED">ARCHIVED</option>
            </select>
          </Field>
          <Field label="Versión">
            <input
              type="text"
              required
              value={form.version}
              onChange={(e) => setForm({ ...form, version: e.target.value })}
              className={INPUT_CLS}
            />
          </Field>
          <Field label="Integración">
            <select
              value={form.integrationType}
              onChange={(e) =>
                setForm({ ...form, integrationType: e.target.value as ModuleIntegrationType })
              }
              className={INPUT_CLS}
            >
              <option value="native">native</option>
              <option value="embedded">embedded</option>
              <option value="external">external</option>
            </select>
          </Field>
        </div>

        <div className="border border-onyx/15 dark:border-concrete/15 bg-concrete/60 dark:bg-dark-canvas p-4 text-xs font-sans text-carbon dark:text-concrete/75">
          {form.integrationType === "native" ? (
            <span>
              <strong className="font-mono uppercase text-[10px] text-onyx dark:text-concrete mr-2">
                [NATIVE]
              </strong>
              Ejecuta un componente React compilado dentro de la plataforma. Requiere seleccionar una
              capacidad registrada en el núcleo.
            </span>
          ) : form.integrationType === "embedded" ? (
            <span>
              <strong className="font-mono uppercase text-[10px] text-moss dark:text-moss-bright mr-2">
                [EMBEDDED]
              </strong>
              Se registra 100% desde el CMS sin tocar código React. Requiere una URL externa{" "}
              <span className="font-mono">https://</span> aislada en contenedor sandbox.
            </span>
          ) : (
            <span>
              <strong className="font-mono uppercase text-[10px] text-moss dark:text-moss-bright mr-2">
                [EXTERNAL]
              </strong>
              Se registra 100% desde el CMS y abre el despliegue independiente o paquete externo en
              pestaña nueva.
            </span>
          )}
        </div>

        {form.integrationType === "native" ? (
          <Field label="Capacidad Nativa Registrada (código fuente)">
            <select
              required
              value={form.nativeComponentKey || ""}
              onChange={(e) =>
                setForm({
                  ...form,
                  nativeComponentKey: e.target.value,
                  externalUrl: "",
                })
              }
              className={INPUT_CLS}
            >
              <option value="">Selecciona componente registrado…</option>
              <option value="structural-beam-lab">structural-beam-lab</option>
              <option value="envelope-thermal-matrix">envelope-thermal-matrix</option>
              <option value="carbon-transect-estimator">carbon-transect-estimator</option>
            </select>
          </Field>
        ) : (
          <Field
            label={
              form.integrationType === "embedded"
                ? "URL Externa Aislada (https:// obligatorio)"
                : "URL Externa o Destino del Módulo (https://)"
            }
          >
            <input
              type="url"
              required
              value={form.externalUrl || ""}
              onChange={(e) =>
                setForm({
                  ...form,
                  externalUrl: e.target.value,
                  nativeComponentKey: "",
                })
              }
              placeholder="https://tools.munarq.mx/..."
              className={INPUT_CLS}
            />
          </Field>
        )}

        <Field label="Descripción corta">
          <textarea
            rows={2}
            required
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className={INPUT_CLS}
          />
        </Field>

        <Field label="Documentación técnica">
          <textarea
            rows={3}
            value={form.documentation || ""}
            onChange={(e) => setForm({ ...form, documentation: e.target.value })}
            className={INPUT_CLS}
          />
        </Field>

        <div className="grid sm:grid-cols-3 gap-4">
          <Field label="Compatibilidad (separado por comas)">
            <input
              type="text"
              value={compatText}
              onChange={(e) => setCompatText(e.target.value)}
              className={INPUT_CLS}
            />
          </Field>
          <Field label="Imagen Key / URL">
            <input
              type="text"
              value={form.thumbnail}
              onChange={(e) => setForm({ ...form, thumbnail: e.target.value })}
              className={INPUT_CLS}
            />
          </Field>
          <Field label="Fecha de lanzamiento">
            <input
              type="text"
              value={form.releaseDate || ""}
              onChange={(e) => setForm({ ...form, releaseDate: e.target.value })}
              className={INPUT_CLS}
            />
          </Field>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="px-6 py-3 bg-onyx text-concrete dark:bg-moss dark:text-concrete font-ui font-semibold text-[10px] tracking-editorial uppercase hover:bg-moss dark:hover:bg-moss-bright transition-colors cursor-pointer inline-flex items-center gap-2"
        >
          {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
          Guardar en Registro →
        </button>
      </form>
    </div>
  );
}

/* ── 2. PROJECTS MANAGER ──────────────────────────────────────────────── */

function ProjectsManager({
  projects,
  onChanged,
  notify,
}: {
  projects: ProjectItem[];
  onChanged: () => Promise<void>;
  notify: (t: "ok" | "err", m: string) => void;
}) {
  const emptyProj: ProjectItem = {
    slug: "",
    index: String(projects.length + 1).padStart(2, "0"),
    title: "",
    location: "CDMX, MX",
    year: "2026",
    type: "Vivienda unifamiliar",
    area: "320 m²",
    coords: "19.43° N · 99.13° W",
    imageKey: "casa-estrato",
    size: "half",
    description: "",
    system: "Tapial compactado + CLT",
    carbonMetric: "-40% CO₂e",
    materials: [],
    datum: "±0.00 M",
    span: "9.00 M",
    crujia: "6.00 m",
    height: "3.60 m",
    levels: "02",
    featured: true,
    status: "PUBLISHED",
    sortOrder: projects.length + 1,
  };

  const [form, setForm] = useState<ProjectItem>(projects[0] ?? emptyProj);
  const [saving, setSaving] = useState(false);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await adminApi.saveProject(form);
      await onChanged();
      notify("ok", `Proyecto "${form.title}" guardado.`);
    } catch (err) {
      notify("err", err instanceof Error ? err.message : "Error al guardar proyecto");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(slug: string) {
    setSaving(true);
    try {
      await adminApi.deleteProject(slug);
      await onChanged();
      setForm(emptyProj);
      notify("ok", `Proyecto "${slug}" eliminado.`);
    } catch (err) {
      notify("err", err instanceof Error ? err.message : "Error al eliminar");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid lg:grid-cols-12 gap-8">
      <div className="lg:col-span-4 border border-onyx/20 dark:border-concrete/20 bg-pure dark:bg-dark-surface">
        <div className="p-4 border-b border-onyx/15 dark:border-concrete/15 flex items-center justify-between">
          <span className="font-ui font-semibold text-[10px] tracking-editorial uppercase text-moss dark:text-moss-bright">
            Archivo de Proyectos
          </span>
          <button
            type="button"
            onClick={() => setForm(emptyProj)}
            className="inline-flex items-center gap-1 font-ui font-semibold text-[10px] uppercase text-onyx dark:text-concrete cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Nuevo
          </button>
        </div>
        <div className="divide-y divide-onyx/10 dark:divide-concrete/10">
          {projects.map((p) => (
            <button
              key={p.slug}
              type="button"
              onClick={() => setForm(p)}
              className={`w-full text-left p-4 cursor-pointer ${
                form.slug === p.slug ? "bg-greige/60 dark:bg-dark-canvas" : ""
              }`}
            >
              <p className="font-mono text-[10px] uppercase text-carbon dark:text-concrete/55">
                ({p.index}) · {p.status} · {p.year}
              </p>
              <p className="font-serif italic text-xl text-onyx dark:text-concrete">{p.title}</p>
            </button>
          ))}
        </div>
      </div>

      <form
        onSubmit={handleSave}
        className="lg:col-span-8 border border-onyx/20 dark:border-concrete/20 bg-pure dark:bg-dark-surface p-6 md:p-8 space-y-4"
      >
        <div className="flex justify-between items-center border-b border-onyx/15 dark:border-concrete/15 pb-3">
          <h2 className="font-serif italic text-2xl text-onyx dark:text-concrete">
            {form.slug ? `Proyecto: ${form.title}` : "Nuevo Proyecto"}
          </h2>
          {form.slug && (
            <button
              type="button"
              onClick={() => handleDelete(form.slug)}
              className="text-red-600 dark:text-red-400 font-mono text-[10px] uppercase inline-flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" /> Eliminar
            </button>
          )}
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <Field label="Slug">
            <input type="text" required value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className={INPUT_CLS} />
          </Field>
          <Field label="Título">
            <input type="text" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={INPUT_CLS} />
          </Field>
          <Field label="Estado">
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as ProjectItem["status"] })} className={INPUT_CLS}>
              <option value="PUBLISHED">PUBLISHED</option>
              <option value="DRAFT">DRAFT</option>
              <option value="ARCHIVED">ARCHIVED</option>
            </select>
          </Field>
        </div>

        <div className="grid sm:grid-cols-4 gap-4">
          <Field label="Índice">
            <input type="text" value={form.index} onChange={(e) => setForm({ ...form, index: e.target.value })} className={INPUT_CLS} />
          </Field>
          <Field label="Ubicación">
            <input type="text" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className={INPUT_CLS} />
          </Field>
          <Field label="Año">
            <input type="text" value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })} className={INPUT_CLS} />
          </Field>
          <Field label="Superficie">
            <input type="text" value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} className={INPUT_CLS} />
          </Field>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <Field label="Tipología">
            <input type="text" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className={INPUT_CLS} />
          </Field>
          <Field label="Imagen Key / URL">
            <input type="text" value={form.imageKey} onChange={(e) => setForm({ ...form, imageKey: e.target.value })} className={INPUT_CLS} />
          </Field>
          <Field label="Métrica CO₂">
            <input type="text" value={form.carbonMetric} onChange={(e) => setForm({ ...form, carbonMetric: e.target.value })} className={INPUT_CLS} />
          </Field>
        </div>

        <Field label="Sistema Estructural">
          <input type="text" value={form.system} onChange={(e) => setForm({ ...form, system: e.target.value })} className={INPUT_CLS} />
        </Field>

        <Field label="Memoria Descriptiva">
          <textarea rows={3} required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={INPUT_CLS} />
        </Field>

        <button
          type="submit"
          disabled={saving}
          className="px-6 py-3 bg-onyx text-concrete dark:bg-moss dark:text-concrete font-ui font-semibold text-[10px] tracking-editorial uppercase cursor-pointer"
        >
          {saving ? "Guardando…" : "Guardar Proyecto →"}
        </button>
      </form>
    </div>
  );
}

/* ── 3. RESEARCH MANAGER ──────────────────────────────────────────────── */

function ResearchManager({
  articles,
  onChanged,
  notify,
}: {
  articles: ResearchArticle[];
  onChanged: () => Promise<void>;
  notify: (t: "ok" | "err", m: string) => void;
}) {
  const emptyArt: ResearchArticle = {
    slug: "",
    index: String(articles.length + 1).padStart(2, "0"),
    title: "",
    discipline: "MATERIALS",
    summary: "",
    body: "",
    author: "MUNΛRQ Lab",
    publishedDate: "2026-12",
    readTime: "6 min",
    documentUrl: "",
    imageKey: "practice-concrete",
    featured: true,
    status: "PUBLISHED",
    sortOrder: articles.length + 1,
  };

  const [form, setForm] = useState<ResearchArticle>(articles[0] ?? emptyArt);
  const [saving, setSaving] = useState(false);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await adminApi.saveResearch(form);
      await onChanged();
      notify("ok", `Artículo "${form.title}" guardado.`);
    } catch (err) {
      notify("err", err instanceof Error ? err.message : "Error al guardar artículo");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(slug: string) {
    setSaving(true);
    try {
      await adminApi.deleteResearch(slug);
      await onChanged();
      setForm(emptyArt);
      notify("ok", `Artículo "${slug}" eliminado.`);
    } catch (err) {
      notify("err", err instanceof Error ? err.message : "Error al eliminar");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid lg:grid-cols-12 gap-8">
      <div className="lg:col-span-4 border border-onyx/20 dark:border-concrete/20 bg-pure dark:bg-dark-surface">
        <div className="p-4 border-b border-onyx/15 dark:border-concrete/15 flex items-center justify-between">
          <span className="font-ui font-semibold text-[10px] tracking-editorial uppercase text-moss dark:text-moss-bright">
            Cuadernos de Investigación
          </span>
          <button
            type="button"
            onClick={() => setForm(emptyArt)}
            className="inline-flex items-center gap-1 font-ui font-semibold text-[10px] uppercase text-onyx dark:text-concrete cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Nuevo
          </button>
        </div>
        <div className="divide-y divide-onyx/10 dark:divide-concrete/10">
          {articles.map((a) => (
            <button
              key={a.slug}
              type="button"
              onClick={() => setForm(a)}
              className={`w-full text-left p-4 cursor-pointer ${
                form.slug === a.slug ? "bg-greige/60 dark:bg-dark-canvas" : ""
              }`}
            >
              <p className="font-mono text-[10px] uppercase text-carbon dark:text-concrete/55">
                {a.discipline} · {a.status}
              </p>
              <p className="font-serif italic text-lg text-onyx dark:text-concrete mt-0.5">
                {a.title}
              </p>
            </button>
          ))}
        </div>
      </div>

      <form
        onSubmit={handleSave}
        className="lg:col-span-8 border border-onyx/20 dark:border-concrete/20 bg-pure dark:bg-dark-surface p-6 md:p-8 space-y-4"
      >
        <div className="flex justify-between items-center border-b border-onyx/15 dark:border-concrete/15 pb-3">
          <h2 className="font-serif italic text-2xl text-onyx dark:text-concrete">
            {form.slug ? `Artículo: ${form.slug}` : "Nuevo Artículo"}
          </h2>
          {form.slug && (
            <button
              type="button"
              onClick={() => handleDelete(form.slug)}
              className="text-red-600 dark:text-red-400 font-mono text-[10px] uppercase inline-flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" /> Eliminar
            </button>
          )}
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <Field label="Slug">
            <input type="text" required value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className={INPUT_CLS} />
          </Field>
          <Field label="Disciplina">
            <select value={form.discipline} onChange={(e) => setForm({ ...form, discipline: e.target.value as ResearchDiscipline })} className={INPUT_CLS}>
              <option value="MATERIALS">MATERIALS</option>
              <option value="ECOLOGY">ECOLOGY</option>
              <option value="COMPUTATIONAL">COMPUTATIONAL</option>
              <option value="BIOCLIMATIC">BIOCLIMATIC</option>
            </select>
          </Field>
          <Field label="Estado">
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as ResearchArticle["status"] })} className={INPUT_CLS}>
              <option value="PUBLISHED">PUBLISHED</option>
              <option value="DRAFT">DRAFT</option>
              <option value="ARCHIVED">ARCHIVED</option>
            </select>
          </Field>
        </div>

        <Field label="Título">
          <input type="text" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={INPUT_CLS} />
        </Field>
        <Field label="Resumen">
          <textarea rows={2} required value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} className={INPUT_CLS} />
        </Field>
        <Field label="Cuerpo Técnico">
          <textarea rows={5} required value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} className={INPUT_CLS} />
        </Field>

        <div className="grid sm:grid-cols-3 gap-4">
          <Field label="Autor">
            <input type="text" value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} className={INPUT_CLS} />
          </Field>
          <Field label="Documento PDF / URL (Opcional)">
            <input type="text" value={form.documentUrl || ""} onChange={(e) => setForm({ ...form, documentUrl: e.target.value })} className={INPUT_CLS} />
          </Field>
          <Field label="Imagen Key">
            <input type="text" value={form.imageKey || ""} onChange={(e) => setForm({ ...form, imageKey: e.target.value })} className={INPUT_CLS} />
          </Field>
        </div>

        <button type="submit" disabled={saving} className="px-6 py-3 bg-onyx text-concrete dark:bg-moss dark:text-concrete font-ui font-semibold text-[10px] tracking-editorial uppercase cursor-pointer">
          {saving ? "Guardando…" : "Guardar Artículo →"}
        </button>
      </form>
    </div>
  );
}

/* ── 4. RESOURCES / PRODUCTS MANAGER ──────────────────────────────────── */

function ResourcesManager({
  resources,
  onChanged,
  notify,
}: {
  resources: ResourceItem[];
  onChanged: () => Promise<void>;
  notify: (t: "ok" | "err", m: string) => void;
}) {
  const emptyRes: ResourceItem = {
    slug: "",
    index: String(resources.length + 1).padStart(2, "0"),
    format: "EXCEL",
    status: "coming-soon",
    title: "",
    subtitle: "",
    description: "",
    version: "v1.0",
    priceMXN: 590,
    specs: [],
    imageKey: "",
    paymentLink: "",
    waitlistEmail: "munarq.studio@gmail.com",
    sortOrder: resources.length + 1,
  };

  const [form, setForm] = useState<ResourceItem>(resources[0] ?? emptyRes);
  const [saving, setSaving] = useState(false);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await adminApi.saveResource(form);
      await onChanged();
      notify("ok", `Recurso "${form.title}" actualizado.`);
    } catch (err) {
      notify("err", err instanceof Error ? err.message : "Error al guardar recurso");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid lg:grid-cols-12 gap-8">
      <div className="lg:col-span-4 border border-onyx/20 dark:border-concrete/20 bg-pure dark:bg-dark-surface">
        <div className="p-4 border-b border-onyx/15 dark:border-concrete/15 flex items-center justify-between">
          <span className="font-ui font-semibold text-[10px] tracking-editorial uppercase text-moss dark:text-moss-bright">
            Productos & Recursos
          </span>
          <button
            type="button"
            onClick={() => setForm(emptyRes)}
            className="inline-flex items-center gap-1 font-ui font-semibold text-[10px] uppercase text-onyx dark:text-concrete cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Nuevo
          </button>
        </div>
        <div className="divide-y divide-onyx/10 dark:divide-concrete/10">
          {resources.map((r) => (
            <button
              key={r.slug}
              type="button"
              onClick={() => setForm(r)}
              className={`w-full text-left p-4 cursor-pointer ${
                form.slug === r.slug ? "bg-greige/60 dark:bg-dark-canvas" : ""
              }`}
            >
              <p className="font-mono text-[10px] uppercase text-carbon dark:text-concrete/55">
                {r.format} · {r.version} · ${r.priceMXN} MXN
              </p>
              <p className="font-serif italic text-xl text-onyx dark:text-concrete">{r.title}</p>
            </button>
          ))}
        </div>
      </div>

      <form
        onSubmit={handleSave}
        className="lg:col-span-8 border border-onyx/20 dark:border-concrete/20 bg-pure dark:bg-dark-surface p-6 md:p-8 space-y-4"
      >
        <div className="grid sm:grid-cols-3 gap-4">
          <Field label="Slug">
            <input type="text" required value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className={INPUT_CLS} />
          </Field>
          <Field label="Formato">
            <select value={form.format} onChange={(e) => setForm({ ...form, format: e.target.value as ResourceFormat })} className={INPUT_CLS}>
              <option value="EXCEL">EXCEL</option>
              <option value="BIM">BIM</option>
              <option value="WEB TOOL">WEB TOOL</option>
              <option value="DOCUMENTO">DOCUMENTO</option>
            </select>
          </Field>
          <Field label="Estado">
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as ResourceStatus })} className={INPUT_CLS}>
              <option value="available">available</option>
              <option value="coming-soon">coming-soon</option>
              <option value="archived">archived</option>
            </select>
          </Field>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <Field label="Título">
            <input type="text" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={INPUT_CLS} />
          </Field>
          <Field label="Versión">
            <input type="text" value={form.version} onChange={(e) => setForm({ ...form, version: e.target.value })} className={INPUT_CLS} />
          </Field>
          <Field label="Precio (MXN)">
            <input type="number" value={form.priceMXN} onChange={(e) => setForm({ ...form, priceMXN: Number(e.target.value) || 0 })} className={INPUT_CLS} />
          </Field>
        </div>

        <Field label="Subtítulo">
          <input type="text" value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} className={INPUT_CLS} />
        </Field>
        <Field label="Descripción">
          <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={INPUT_CLS} />
        </Field>
        <Field label="Stripe Payment Link (https://buy.stripe.com/...)">
          <input type="text" value={form.paymentLink} onChange={(e) => setForm({ ...form, paymentLink: e.target.value })} className={INPUT_CLS} />
        </Field>

        <button type="submit" disabled={saving} className="px-6 py-3 bg-onyx text-concrete dark:bg-moss dark:text-concrete font-ui font-semibold text-[10px] tracking-editorial uppercase cursor-pointer">
          {saving ? "Guardando…" : "Guardar Recurso →"}
        </button>
      </form>
    </div>
  );
}

/* ── 5. MEDIA LIBRARY MANAGER ─────────────────────────────────────────── */

function MediaManager({
  media,
  onChanged,
  notify,
}: {
  media: MediaAssetItem[];
  onChanged: () => Promise<void>;
  notify: (t: "ok" | "err", m: string) => void;
}) {
  const [form, setForm] = useState<MediaAssetItem>({
    key: "",
    title: "",
    category: "projects",
    url: "",
    altText: "",
    aspectRatio: "16:9",
  });
  const [saving, setSaving] = useState(false);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await adminApi.saveMedia(form);
      await onChanged();
      notify("ok", `Activo "${form.key}" guardado.`);
    } catch (err) {
      notify("err", err instanceof Error ? err.message : "Error al guardar media");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid lg:grid-cols-12 gap-8">
      <div className="lg:col-span-6 border border-onyx/20 dark:border-concrete/20 bg-pure dark:bg-dark-surface divide-y divide-onyx/10 dark:divide-concrete/10">
        {media.map((m) => (
          <div key={m.key} className="p-4 flex items-center justify-between gap-4">
            <div>
              <p className="font-mono text-[10px] uppercase text-moss dark:text-moss-bright">
                {m.key} · {m.category}
              </p>
              <p className="font-sans text-sm text-onyx dark:text-concrete">{m.title}</p>
              <p className="font-mono text-[10px] text-carbon dark:text-concrete/50 truncate max-w-xs">
                {m.url}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setForm(m)}
              className="px-3 py-1.5 border border-onyx/20 dark:border-concrete/20 font-ui text-[10px] uppercase cursor-pointer"
            >
              Editar
            </button>
          </div>
        ))}
      </div>

      <form
        onSubmit={handleSave}
        className="lg:col-span-6 border border-onyx/20 dark:border-concrete/20 bg-pure dark:bg-dark-surface p-6 space-y-4"
      >
        <h2 className="font-serif italic text-2xl text-onyx dark:text-concrete">
          Registrar Activo Multimedia
        </h2>
        <Field label="Key identificadora (ej: pabellon-norte)">
          <input type="text" required value={form.key} onChange={(e) => setForm({ ...form, key: e.target.value })} className={INPUT_CLS} />
        </Field>
        <Field label="Título">
          <input type="text" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={INPUT_CLS} />
        </Field>
        <Field label="URL (https://... o asset:hero-monolith)">
          <input type="text" required value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} className={INPUT_CLS} />
        </Field>
        <Field label="Texto Alternativo (Accesibilidad)">
          <input type="text" required value={form.altText} onChange={(e) => setForm({ ...form, altText: e.target.value })} className={INPUT_CLS} />
        </Field>
        <button type="submit" disabled={saving} className="px-6 py-3 bg-onyx text-concrete dark:bg-moss dark:text-concrete font-ui font-semibold text-[10px] tracking-editorial uppercase cursor-pointer">
          {saving ? "Guardando…" : "Guardar Activo →"}
        </button>
      </form>
    </div>
  );
}

/* ── 6. NAVIGATION & HOMEPAGE SETTINGS MANAGER ────────────────────────── */

function SettingsManager({
  navigation,
  homepage,
  onChanged,
  notify,
}: {
  navigation: NavItemConfig[];
  homepage: HomepageSettings;
  onChanged: () => Promise<void>;
  notify: (t: "ok" | "err", m: string) => void;
}) {
  const [navItems, setNavItems] = useState<NavItemConfig[]>(navigation);
  const [homeForm, setHomeForm] = useState<HomepageSettings>(homepage);
  const [saving, setSaving] = useState(false);

  async function saveNav() {
    setSaving(true);
    try {
      await adminApi.saveNavigation(navItems);
      await onChanged();
      notify("ok", "Navegación actualizada.");
    } catch (err) {
      notify("err", err instanceof Error ? err.message : "Error al guardar navegación");
    } finally {
      setSaving(false);
    }
  }

  async function saveHome(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await adminApi.saveHomepage(homeForm);
      await onChanged();
      notify("ok", "Portada actualizada.");
    } catch (err) {
      notify("err", err instanceof Error ? err.message : "Error al guardar portada");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid lg:grid-cols-12 gap-8">
      <div className="lg:col-span-5 border border-onyx/20 dark:border-concrete/20 bg-pure dark:bg-dark-surface p-6 space-y-4">
        <h2 className="font-serif italic text-2xl text-onyx dark:text-concrete">
          Visibilidad & Orden de Navegación
        </h2>
        <div className="divide-y divide-onyx/10 dark:divide-concrete/10">
          {navItems.map((item, idx) => (
            <div key={item.id} className="py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={item.visible}
                  onChange={(e) => {
                    const copy = [...navItems];
                    copy[idx] = { ...item, visible: e.target.checked };
                    setNavItems(copy);
                  }}
                  className="accent-moss"
                />
                <input
                  type="text"
                  value={item.label}
                  onChange={(e) => {
                    const copy = [...navItems];
                    copy[idx] = { ...item, label: e.target.value };
                    setNavItems(copy);
                  }}
                  className="px-2 py-1 border border-onyx/20 dark:border-concrete/20 bg-concrete dark:bg-dark-canvas font-ui text-xs text-onyx dark:text-concrete w-28"
                />
              </div>
              <input
                type="number"
                value={item.order}
                onChange={(e) => {
                  const copy = [...navItems];
                  copy[idx] = { ...item, order: Number(e.target.value) || 1 };
                  setNavItems(copy);
                }}
                className="w-16 px-2 py-1 border border-onyx/20 dark:border-concrete/20 bg-concrete dark:bg-dark-canvas font-mono text-xs text-right text-onyx dark:text-concrete"
              />
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={saveNav}
          disabled={saving}
          className="px-5 py-3 bg-onyx text-concrete dark:bg-moss dark:text-concrete font-ui font-semibold text-[10px] tracking-editorial uppercase cursor-pointer"
        >
          Guardar Navegación →
        </button>
      </div>

      <form
        onSubmit={saveHome}
        className="lg:col-span-7 border border-onyx/20 dark:border-concrete/20 bg-pure dark:bg-dark-surface p-6 space-y-4"
      >
        <h2 className="font-serif italic text-2xl text-onyx dark:text-concrete">
          Contenido Destacado en Portada
        </h2>
        <Field label="Kicker superior">
          <input type="text" value={homeForm.heroKicker} onChange={(e) => setHomeForm({ ...homeForm, heroKicker: e.target.value })} className={INPUT_CLS} />
        </Field>
        <Field label="Descripción Hero">
          <textarea rows={2} value={homeForm.heroDescription} onChange={(e) => setHomeForm({ ...homeForm, heroDescription: e.target.value })} className={INPUT_CLS} />
        </Field>
        <Field label="Titular de Manifiesto">
          <textarea rows={2} value={homeForm.manifestoHeadline} onChange={(e) => setHomeForm({ ...homeForm, manifestoHeadline: e.target.value })} className={INPUT_CLS} />
        </Field>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Correo oficial">
            <input type="email" value={homeForm.studioEmail} onChange={(e) => setHomeForm({ ...homeForm, studioEmail: e.target.value })} className={INPUT_CLS} />
          </Field>
          <Field label="Sede">
            <input type="text" value={homeForm.studioLocation} onChange={(e) => setHomeForm({ ...homeForm, studioLocation: e.target.value })} className={INPUT_CLS} />
          </Field>
        </div>
        <button type="submit" disabled={saving} className="px-5 py-3 bg-onyx text-concrete dark:bg-moss dark:text-concrete font-ui font-semibold text-[10px] tracking-editorial uppercase cursor-pointer">
          Guardar Portada →
        </button>
      </form>
    </div>
  );
}

/* ── 7. RFP LEADS MANAGER ─────────────────────────────────────────────── */

function LeadsManager({
  leads,
  onChanged,
  notify,
}: {
  leads: AdminCmsPayload["leads"];
  onChanged: () => Promise<void>;
  notify: (t: "ok" | "err", m: string) => void;
}) {
  async function handleStatusChange(referenceId: string, status: string) {
    try {
      await adminApi.updateLeadStatus(referenceId, status);
      await onChanged();
      notify("ok", `Estado actualizado para ${referenceId}.`);
    } catch (err) {
      notify("err", err instanceof Error ? err.message : "Error al actualizar lead");
    }
  }

  return (
    <div className="border border-onyx/20 dark:border-concrete/20 bg-pure dark:bg-dark-surface overflow-x-auto">
      {leads.length === 0 ? (
        <div className="p-12 text-center font-mono text-xs uppercase text-carbon dark:text-concrete/60">
          No hay solicitudes registradas todavía en PostgreSQL.
        </div>
      ) : (
        <table className="w-full text-left border-collapse tabular-nums">
          <thead>
            <tr className="border-b border-onyx/20 dark:border-concrete/20 font-ui text-[10px] tracking-[0.14em] uppercase text-carbon dark:text-concrete/60">
              <th className="p-4">Folio</th>
              <th className="p-4">Cliente</th>
              <th className="p-4">Tipología / Superficie</th>
              <th className="p-4">Notas</th>
              <th className="p-4">Estado</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-onyx/10 dark:divide-concrete/10 text-xs">
            {leads.map((l) => (
              <tr key={l.referenceId}>
                <td className="p-4 font-mono text-moss dark:text-moss-bright">{l.referenceId}</td>
                <td className="p-4">
                  <p className="font-sans font-medium text-onyx dark:text-concrete">{l.clientName}</p>
                  <p className="font-mono text-[10px] text-carbon dark:text-concrete/60">{l.clientEmail}</p>
                </td>
                <td className="p-4 font-sans text-onyx dark:text-concrete">
                  {l.typology} · {l.areaM2} m²
                </td>
                <td className="p-4 font-sans text-carbon dark:text-concrete/70 max-w-xs truncate">
                  {l.siteLocationNotes || l.environmentalObjective || "—"}
                </td>
                <td className="p-4">
                  <select
                    value={l.status}
                    onChange={(e) => handleStatusChange(l.referenceId, e.target.value)}
                    className="px-2 py-1 border border-onyx/20 dark:border-concrete/20 bg-concrete dark:bg-dark-canvas font-mono text-[10px] uppercase text-onyx dark:text-concrete"
                  >
                    <option value="new">new</option>
                    <option value="contacted">contacted</option>
                    <option value="qualified">qualified</option>
                    <option value="archived">archived</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

const INPUT_CLS =
  "w-full px-3 py-2 bg-concrete dark:bg-dark-canvas border border-onyx/20 dark:border-concrete/20 font-sans text-xs text-onyx dark:text-concrete focus:border-moss focus:outline-none";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="font-ui text-[10px] tracking-[0.14em] uppercase text-carbon dark:text-concrete/60 block mb-1.5">
        {label}
      </label>
      {children}
    </div>
  );
}
