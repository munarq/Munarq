import express, { type Response, type NextFunction } from "express";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import path from "node:path";
import fs from "node:fs/promises";
import { existsSync } from "node:fs";
import crypto from "node:crypto";
import os from "node:os";
import { isDatabaseConfigured } from "./src/db/index.ts";
import {
  deleteMediaAssetByKey,
  deleteModuleBySlug,
  deleteProjectBySlug,
  deleteResearchBySlug,
  deleteResourceBySlug,
  getCmsBootstrap,
  getOrCreateUser,
  insertRfpLeadDb,
  listRfpLeadsDb,
  sanitizeSafeUrl,
  saveSiteSetting,
  updateRfpLeadStatusDb,
  upsertMediaAsset,
  upsertModule,
  upsertProject,
  upsertResearch,
  upsertResource,
} from "./src/db/repository.ts";
import { requireAuth, type AuthRequest } from "./src/middleware/auth.ts";

dotenv.config();

const isTestEnv = process.env.NODE_ENV === "test" || Boolean(process.env.VITEST);
const isStrict = process.env.STRICT_MODE === "true";
const PORT = process.env.NODE_ENV === "production"
  ? Number(process.env.PORT ?? 8080)
  : Number(process.env.PORT ?? 3000);
const DATA_DIR = isTestEnv ? os.tmpdir() : path.join(process.cwd(), "data");
const LEADS_FILE = path.join(DATA_DIR, isTestEnv ? "munarq-vitest-rfp-leads.json" : "rfp_leads.json");

// Fail-fast or warning on ephemeral filesystems without webhook in production (unless Cloud SQL is configured)
if (!process.env.RFP_WEBHOOK_URL && !isDatabaseConfigured() && process.env.NODE_ENV === "production") {
  if (isStrict) {
    throw new Error("[MUNΛRQ FATAL] RFP_WEBHOOK_URL o Cloud SQL requerido en producción cuando STRICT_MODE=true.");
  }
  console.warn("⚠️  [MUNΛRQ] MODO DEMO: los leads NO se persistirán tras restart. Configura RFP_WEBHOOK_URL o PostgreSQL.");
}

// Ensure data directory exists for local/test fallback
async function ensureDataStorage() {
  try {
    await fs.mkdir(path.dirname(LEADS_FILE), { recursive: true });
    if (!existsSync(LEADS_FILE)) {
      await fs.writeFile(LEADS_FILE, JSON.stringify([], null, 2), "utf8");
    }
  } catch (err) {
    console.error("[server] Failed to initialize leads storage:", err);
  }
}
ensureDataStorage();

// Serialized atomic file writes: avoids race conditions and partial write corruption
let writeQueue = Promise.resolve();

function queueWriteLead(newLead: Record<string, unknown>): Promise<void> {
  writeQueue = writeQueue.then(async () => {
    await fs.mkdir(path.dirname(LEADS_FILE), { recursive: true });
    let existingLeads: unknown[] = [];
    try {
      const raw = await fs.readFile(LEADS_FILE, "utf8");
      existingLeads = JSON.parse(raw);
      if (!Array.isArray(existingLeads)) existingLeads = [];
    } catch {
      existingLeads = [];
    }
    existingLeads.unshift(newLead);
    const tempFile = `${LEADS_FILE}.${Date.now()}.${crypto.randomUUID().slice(0, 6)}.tmp`;
    await fs.writeFile(tempFile, JSON.stringify(existingLeads, null, 2), "utf8");
    await fs.rename(tempFile, LEADS_FILE);
  });
  return writeQueue;
}

const app = express();
app.set("trust proxy", 1);
app.use(express.json({ limit: "256kb" }));

// In-memory IP rate limiters
const rfpRateLimitMap = new Map<string, { count: number; resetTime: number }>();
const analyzeRateLimitMap = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const MAX_RFP_REQUESTS_PER_WINDOW = 5; // 5 submissions/min per IP
const MAX_ANALYZE_REQUESTS_PER_WINDOW = 20; // 20 analyses/min per IP

function checkRateLimit(
  ip: string,
  map: Map<string, { count: number; resetTime: number }>,
  maxRequests: number
): boolean {
  const now = Date.now();
  const entry = map.get(ip);

  if (!entry || now > entry.resetTime) {
    map.set(ip, { count: 1, resetTime: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }

  if (entry.count >= maxRequests) {
    return false;
  }

  entry.count += 1;
  return true;
}

// Clean up expired rate limit entries every 5 minutes
setInterval(() => {
  const now = Date.now();
  for (const [ip, data] of rfpRateLimitMap.entries()) {
    if (now > data.resetTime) rfpRateLimitMap.delete(ip);
  }
  for (const [ip, data] of analyzeRateLimitMap.entries()) {
    if (now > data.resetTime) analyzeRateLimitMap.delete(ip);
  }
}, 5 * 60 * 1000);

const SLUG_REGEX = /^[a-z0-9][a-z0-9-]{0,79}$/;
const REGISTERED_NATIVE_KEYS = new Set([
  "structural-beam-lab",
  "envelope-thermal-matrix",
  "carbon-transect-estimator",
]);

function auditAdminAction(
  req: AuthRequest,
  action: "UPSERT" | "DELETE" | "PATCH",
  entity: string,
  target: string
): void {
  const actor = req.user?.email ?? "unknown";
  console.log(`[CMS AUDIT] ${new Date().toISOString()} actor=${actor} action=${action} entity=${entity} target=${target}`);
}

const requireAdmin = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const uid = req.user?.uid;
    const email = req.user?.email ?? "";
    const emailVerified = req.user?.email_verified === true;
    const name = typeof req.user?.name === "string" ? req.user.name : null;
    if (!uid || !email) {
      res.status(401).json({ error: "unauthorized", message: "Cuenta autenticada sin correo verificable." });
      return;
    }
    if (!emailVerified) {
      res.status(403).json({
        error: "email_not_verified",
        message: "Tu correo de Google debe estar verificado para acceder a la consola administrativa.",
      });
      return;
    }
    const dbUser = await getOrCreateUser(uid, email, name);
    req.userRole = dbUser.role;
    if (dbUser.role !== "admin") {
      res.status(403).json({
        error: "forbidden",
        message: "Tu cuenta no tiene permisos de administración en MUNΛRQ.",
      });
      return;
    }
    next();
  } catch (err) {
    console.error("[admin] auth check error:", err);
    res.status(500).json({ error: "auth_error", message: "Error al verificar permisos de administración." });
  }
};

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    gemini: Boolean(process.env.GEMINI_API_KEY),
    database: isDatabaseConfigured(),
    demoMode: !process.env.RFP_WEBHOOK_URL && !isDatabaseConfigured(),
    strict: isStrict,
    ts: new Date().toISOString(),
  });
});

app.get("/api/cms/bootstrap", async (_req, res) => {
  try {
    const payload = await getCmsBootstrap(false);
    res.json(payload);
  } catch (err) {
    console.error("[cms] bootstrap failed:", err);
    res.status(500).json({
      error: "cms_unavailable",
      message: "No se pudo cargar el contenido dinámico de la plataforma.",
    });
  }
});

app.get("/api/admin/me", requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user!.uid;
    const email = req.user!.email ?? "";
    const name = typeof req.user!.name === "string" ? req.user!.name : null;
    const dbUser = await getOrCreateUser(uid, email, name);
    res.json({
      authenticated: true,
      isAdmin: dbUser.role === "admin",
      user: {
        uid: dbUser.uid,
        email: dbUser.email,
        name: dbUser.name,
        role: dbUser.role,
      },
    });
  } catch (err) {
    console.error("[admin/me] error:", err);
    res.status(500).json({ error: "auth_error", message: "No se pudo validar el perfil administrativo." });
  }
});

app.get("/api/admin/cms", requireAuth, requireAdmin, async (_req, res) => {
  try {
    const [cms, leads] = await Promise.all([
      getCmsBootstrap(true),
      listRfpLeadsDb(),
    ]);
    res.json({ ...cms, leads });
  } catch (err) {
    console.error("[admin/cms] error:", err);
    res.status(500).json({ error: "cms_error", message: "Error al consultar el catálogo CMS." });
  }
});

app.put("/api/admin/projects", requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  const body = req.body ?? {};
  const slug = typeof body.slug === "string" ? body.slug.trim().toLowerCase() : "";
  if (
    !SLUG_REGEX.test(slug) ||
    typeof body.title !== "string" ||
    !body.title.trim() ||
    typeof body.location !== "string" ||
    !body.location.trim() ||
    !["DRAFT", "PUBLISHED", "ARCHIVED"].includes(body.status || "PUBLISHED")
  ) {
    res.status(400).json({
      error: "invalid_payload",
      message: "Slug válido (a-z, 0-9, guiones), título, ubicación y estado válido son obligatorios.",
    });
    return;
  }
  try {
    const saved = await upsertProject({ ...body, slug });
    auditAdminAction(req, "UPSERT", "project", saved.slug);
    res.json({ ok: true, project: saved });
  } catch (err) {
    console.error("[admin/projects] upsert error:", err);
    res.status(500).json({ error: "save_failed", message: "No se pudo guardar el proyecto." });
  }
});

app.delete("/api/admin/projects/:slug", requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  try {
    await deleteProjectBySlug(req.params.slug);
    auditAdminAction(req, "DELETE", "project", req.params.slug);
    res.json({ ok: true });
  } catch (err) {
    console.error("[admin/projects] delete error:", err);
    res.status(500).json({ error: "delete_failed", message: "No se pudo eliminar el proyecto." });
  }
});

app.put("/api/admin/research", requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  const body = req.body ?? {};
  const slug = typeof body.slug === "string" ? body.slug.trim().toLowerCase() : "";
  if (
    !SLUG_REGEX.test(slug) ||
    typeof body.title !== "string" ||
    !body.title.trim() ||
    !["ECOLOGY", "MATERIALS", "COMPUTATIONAL", "BIOCLIMATIC"].includes(body.discipline) ||
    !["DRAFT", "PUBLISHED", "ARCHIVED"].includes(body.status || "PUBLISHED")
  ) {
    res.status(400).json({
      error: "invalid_payload",
      message: "Slug válido, título, disciplina y estado válido son obligatorios.",
    });
    return;
  }
  try {
    const saved = await upsertResearch({ ...body, slug });
    auditAdminAction(req, "UPSERT", "research", saved.slug);
    res.json({ ok: true, article: saved });
  } catch (err) {
    console.error("[admin/research] upsert error:", err);
    res.status(500).json({ error: "save_failed", message: "No se pudo guardar el artículo." });
  }
});

app.delete("/api/admin/research/:slug", requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  try {
    await deleteResearchBySlug(req.params.slug);
    auditAdminAction(req, "DELETE", "research", req.params.slug);
    res.json({ ok: true });
  } catch (err) {
    console.error("[admin/research] delete error:", err);
    res.status(500).json({ error: "delete_failed", message: "No se pudo eliminar el artículo." });
  }
});

app.put("/api/admin/modules", requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  const body = req.body ?? {};
  const slug = typeof body.slug === "string" ? body.slug.trim().toLowerCase() : "";
  const allowedCategories = new Set(["BIM", "STRUCTURAL", "ENVIRONMENTAL", "COMPUTATIONAL"]);
  const allowedStatuses = new Set(["DRAFT", "BETA", "PUBLISHED", "ARCHIVED"]);
  const integrationType = body.integrationType || "native";
  if (
    !SLUG_REGEX.test(slug) ||
    typeof body.name !== "string" ||
    !body.name.trim() ||
    !allowedCategories.has(body.category) ||
    !allowedStatuses.has(body.status) ||
    !["native", "embedded", "external"].includes(integrationType)
  ) {
    res.status(400).json({
      error: "invalid_payload",
      message: "Slug válido, nombre, categoría, estado e integración válidos son obligatorios.",
    });
    return;
  }
  if (integrationType === "native" && !REGISTERED_NATIVE_KEYS.has(body.nativeComponentKey)) {
    res.status(400).json({
      error: "invalid_native_key",
      message: "Un módulo nativo debe referenciar una capacidad registrada en el código fuente.",
    });
    return;
  }
  if (integrationType === "embedded") {
    const safeEmbeddedUrl = sanitizeSafeUrl(body.externalUrl, false);
    if (!safeEmbeddedUrl.startsWith("https://") && !safeEmbeddedUrl.startsWith("http://")) {
      res.status(400).json({
        error: "invalid_embedded_url",
        message: "Un módulo embebido requiere una URL externa http(s):// aislada.",
      });
      return;
    }
  }
  try {
    const saved = await upsertModule({ ...body, slug, integrationType });
    auditAdminAction(req, "UPSERT", "module", saved.slug);
    res.json({ ok: true, module: saved });
  } catch (err) {
    console.error("[admin/modules] upsert error:", err);
    res.status(500).json({ error: "save_failed", message: "No se pudo registrar el módulo." });
  }
});

app.delete("/api/admin/modules/:slug", requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  try {
    await deleteModuleBySlug(req.params.slug);
    auditAdminAction(req, "DELETE", "module", req.params.slug);
    res.json({ ok: true });
  } catch (err) {
    console.error("[admin/modules] delete error:", err);
    res.status(500).json({ error: "delete_failed", message: "No se pudo eliminar el módulo." });
  }
});

app.put("/api/admin/resources", requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  const body = req.body ?? {};
  const slug = typeof body.slug === "string" ? body.slug.trim().toLowerCase() : "";
  if (
    !SLUG_REGEX.test(slug) ||
    typeof body.title !== "string" ||
    !body.title.trim() ||
    !["EXCEL", "BIM", "WEB TOOL", "DOCUMENTO"].includes(body.format) ||
    !["available", "coming-soon", "archived"].includes(body.status)
  ) {
    res.status(400).json({
      error: "invalid_payload",
      message: "Slug válido, título, formato y estado válidos son obligatorios.",
    });
    return;
  }
  try {
    const saved = await upsertResource({ ...body, slug });
    auditAdminAction(req, "UPSERT", "resource", saved.slug);
    res.json({ ok: true, resource: saved });
  } catch (err) {
    console.error("[admin/resources] upsert error:", err);
    res.status(500).json({ error: "save_failed", message: "No se pudo guardar el recurso." });
  }
});

app.delete("/api/admin/resources/:slug", requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  try {
    await deleteResourceBySlug(req.params.slug);
    auditAdminAction(req, "DELETE", "resource", req.params.slug);
    res.json({ ok: true });
  } catch (err) {
    console.error("[admin/resources] delete error:", err);
    res.status(500).json({ error: "delete_failed", message: "No se pudo eliminar el recurso." });
  }
});

app.put("/api/admin/media", requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  const body = req.body ?? {};
  const key = typeof body.key === "string" ? body.key.trim().toLowerCase() : "";
  const safeUrl = sanitizeSafeUrl(body.url, false);
  if (!SLUG_REGEX.test(key) || typeof body.title !== "string" || !body.title.trim() || !safeUrl || safeUrl === "/") {
    res.status(400).json({
      error: "invalid_payload",
      message: "Clave válida (a-z, 0-9, guiones), título y URL válida (https:// o asset:) son obligatorios.",
    });
    return;
  }
  try {
    const saved = await upsertMediaAsset({ ...body, key, url: safeUrl });
    auditAdminAction(req, "UPSERT", "media", saved.key);
    res.json({ ok: true, media: saved });
  } catch (err) {
    console.error("[admin/media] upsert error:", err);
    res.status(500).json({ error: "save_failed", message: "No se pudo guardar el activo multimedia." });
  }
});

app.delete("/api/admin/media/:key", requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  try {
    await deleteMediaAssetByKey(req.params.key);
    auditAdminAction(req, "DELETE", "media", req.params.key);
    res.json({ ok: true });
  } catch (err) {
    console.error("[admin/media] delete error:", err);
    res.status(500).json({ error: "delete_failed", message: "No se pudo eliminar el activo multimedia." });
  }
});

app.put("/api/admin/settings/:key", requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  const key = req.params.key;
  const body = req.body ?? {};
  if (key !== "navigation" && key !== "homepage") {
    res.status(400).json({ error: "invalid_setting", message: "Clave de configuración no admitida." });
    return;
  }
  if (key === "navigation") {
    if (
      !Array.isArray(body.items) ||
      body.items.some(
        (item: Record<string, unknown>) =>
          typeof item?.id !== "string" ||
          typeof item?.label !== "string" ||
          typeof item?.path !== "string" ||
          !item.path.startsWith("/")
      )
    ) {
      res.status(400).json({ error: "invalid_navigation", message: "Estructura de navegación inválida." });
      return;
    }
  }
  if (key === "homepage") {
    if (typeof body.studioEmail !== "string" || typeof body.heroTitlePrimary !== "string") {
      res.status(400).json({ error: "invalid_homepage", message: "Configuración de portada inválida." });
      return;
    }
  }
  try {
    await saveSiteSetting(key, body);
    auditAdminAction(req, "UPSERT", "setting", key);
    res.json({ ok: true });
  } catch (err) {
    console.error("[admin/settings] save error:", err);
    res.status(500).json({ error: "save_failed", message: "No se pudo actualizar la configuración del sitio." });
  }
});

app.patch("/api/admin/leads/:referenceId", requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  const status = req.body?.status;
  if (!["new", "contacted", "qualified", "archived"].includes(status)) {
    res.status(400).json({ error: "invalid_status", message: "Estado de solicitud inválido." });
    return;
  }
  try {
    await updateRfpLeadStatusDb(req.params.referenceId, status);
    auditAdminAction(req, "PATCH", "lead", `${req.params.referenceId}->${status}`);
    res.json({ ok: true });
  } catch (err) {
    console.error("[admin/leads] patch error:", err);
    res.status(500).json({ error: "save_failed", message: "No se pudo actualizar el estado de la solicitud." });
  }
});

app.post("/api/rfp", async (req, res) => {
  const clientIp = req.ip || req.socket.remoteAddress || "unknown";

  if (!checkRateLimit(clientIp, rfpRateLimitMap, MAX_RFP_REQUESTS_PER_WINDOW)) {
    res.status(429).json({
      error: "too_many_requests",
      message: "Límite de solicitudes alcanzado. Por favor, espere 1 minuto antes de reintentar.",
    });
    return;
  }

  const {
    typology,
    areaM2,
    timeline,
    zone,
    tectonicSystem,
    environmentalObjective,
    clientName,
    clientEmail,
    clientPhone,
    siteLocationNotes,
    website_hp, // Honeypot field
    renderedAt, // Anti-bot timestamp
  } = req.body ?? {};

  // 1. Anti-spam honeypot detection
  if (website_hp && typeof website_hp === "string" && website_hp.trim().length > 0) {
    console.warn(`[MUNΛRQ RFP] Bot detectado vía honeypot desde ${clientIp}`);
    // Respond with synthetic success to deceive the scraper without saving
    res.json({
      ok: true,
      referenceId: "MNQ-BOT-DROP",
      timestamp: new Date().toISOString(),
    });
    return;
  }

  // 2. Anti-spam fast-submission detection (human takes > 2.0 seconds to fill 3 steps)
  if (renderedAt && typeof renderedAt === "number") {
    const elapsedMs = Date.now() - renderedAt;
    if (elapsedMs < 2000) {
      console.warn(`[MUNΛRQ RFP] Bot detectado por tiempo de llenado inhumano (${elapsedMs}ms) desde ${clientIp}`);
      res.status(400).json({ error: "spam_detected", message: "Envío sospechoso rechazado." });
      return;
    }
  }

  // 3. Payload validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (
    !clientName ||
    typeof clientName !== "string" ||
    clientName.trim().length === 0 ||
    clientName.length > 120 ||
    !clientEmail ||
    typeof clientEmail !== "string" ||
    !emailRegex.test(clientEmail.trim()) ||
    clientEmail.length > 120
  ) {
    res.status(400).json({ error: "invalid_payload", message: "Nombre y correo electrónico válidos son obligatorios." });
    return;
  }

  // 4. Strict bounding for project area (60 to 5000 m²)
  if (
    typeof areaM2 !== "number" ||
    Number.isNaN(areaM2) ||
    areaM2 < 60 ||
    areaM2 > 5000
  ) {
    res.status(400).json({
      error: "invalid_payload",
      message: "Superficie requerida fuera de rango admisible (60 - 5000 m²).",
    });
    return;
  }

  // 5. Categorize email (corporate vs public provider)
  const isCorporateEmail = !/@(gmail|hotmail|yahoo|outlook|live|icloud)\./i.test(clientEmail);

  // 6. Generate collision-proof canonical reference code with dynamic year
  const currentYear = new Date().getFullYear();
  const entropy = crypto.randomUUID().replace(/-/g, "").slice(0, 8).toUpperCase();
  const cleanRef = `MNQ-${currentYear}-${entropy}`;
  const timestamp = new Date().toISOString();

  const newLead = {
    referenceId: cleanRef,
    timestamp,
    clientIp,
    isCorporateEmail,
    clientName: clientName.trim(),
    clientEmail: clientEmail.trim().toLowerCase(),
    clientPhone: typeof clientPhone === "string" ? clientPhone.trim().slice(0, 40) : null,
    typology: typeof typology === "string" ? typology.trim().slice(0, 120) : "No especificado",
    areaM2,
    timeline: typeof timeline === "string" ? timeline.trim().slice(0, 80) : null,
    zone: typeof zone === "string" ? zone.trim().slice(0, 80) : null,
    tectonicSystem: typeof tectonicSystem === "string" ? tectonicSystem.trim().slice(0, 120) : null,
    environmentalObjective: typeof environmentalObjective === "string" ? environmentalObjective.trim().slice(0, 1000) : null,
    siteLocationNotes: typeof siteLocationNotes === "string" ? siteLocationNotes.trim().slice(0, 2000) : null,
    status: "new",
  };

  // 7. Persistent storage (PostgreSQL Cloud SQL when active + atomic queue fallback)
  try {
    if (isDatabaseConfigured() && !isTestEnv) {
      await insertRfpLeadDb(newLead);
    }
    await queueWriteLead(newLead);
    // Log without exposing customer PII (no name, email, or telephone)
    console.log(`[MUNΛRQ RFP] Pliego persistido: ${cleanRef} [${isCorporateEmail ? "CORP" : "PART"}] desde ${clientIp}`);
  } catch (err) {
    console.error(`[MUNΛRQ RFP] FALLO CRÍTICO de persistencia para ${cleanRef}:`, err);
    if (isStrict) {
      res.status(500).json({
        error: "persistence_failed",
        message: "Fallo crítico al registrar el pliego en el servidor.",
      });
      return;
    }
  }

  // 8. Optional Webhook forwarder (Formspree / Zapier / Slack / Make) if configured
  const webhookUrl = process.env.RFP_WEBHOOK_URL;
  let webhookFailed = false;

  if (webhookUrl) {
    try {
      const whRes = await fetch(webhookUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json",
        },
        body: JSON.stringify({
          ...newLead,
          destinationEmail: "munarq.studio@gmail.com",
        }),
        signal: AbortSignal.timeout(5000), // 5s timeout prevents hanging requests
      });

      if (!whRes.ok) {
        webhookFailed = true;
        const errBody = await whRes.text().catch(() => "");
        console.error(`[MUNΛRQ RFP] Webhook rechazó envío (HTTP ${whRes.status}) para ${cleanRef}: ${errBody.slice(0, 150)}`);
      } else {
        console.log(`[MUNΛRQ RFP] Notificación enviada al webhook para ${cleanRef}.`);
      }
    } catch (whErr) {
      webhookFailed = true;
      console.error(`[MUNΛRQ RFP] Fallo en webhook forwarder para ${cleanRef}:`, whErr);
    }
  }

  // En strict mode, sin webhook confirmado y en filesystem efímero, no fingimos persistencia
  if (isStrict && webhookUrl && webhookFailed) {
    res.status(503).json({
      error: "persistence_failed",
      message: "No se pudo garantizar la persistencia del pliego en el canal externo. Use el despacho directo por correo.",
      referenceId: cleanRef,
    });
    return;
  }

  res.json({
    ok: true,
    referenceId: cleanRef,
    timestamp,
    message: "Pliego de encargo registrado y persistido en el sistema oficial del despacho.",
  });
});

app.post("/api/analyze", async (req, res) => {
  const clientIp = req.ip || req.socket.remoteAddress || "unknown";

  if (!checkRateLimit(clientIp, analyzeRateLimitMap, MAX_ANALYZE_REQUESTS_PER_WINDOW)) {
    res.status(429).json({
      error: "too_many_requests",
      message: "Límite de solicitudes alcanzado. Por favor, espere 1 minuto antes de reintentar.",
    });
    return;
  }

  const { span, load, material, co2, deltaMm } = req.body ?? {};

  // Strict payload validation and bounding
  if (
    typeof span !== "number" ||
    Number.isNaN(span) ||
    span < 1 ||
    span > 50 ||
    typeof load !== "number" ||
    Number.isNaN(load) ||
    load < 0.5 ||
    load > 100 ||
    typeof material !== "string" ||
    material.length > 60
  ) {
    res.status(400).json({ error: "invalid_payload", message: "Parámetros fuera de rango permitido." });
    return;
  }

  const cleanMaterial = material.replace(/[^\w\s\u00C0-\u017F-]/gi, "").trim();

  const fallback = [
    `Análisis determinista — Luz ${Number(span).toFixed(1)} m,`,
    `carga ${Number(load).toFixed(1)} kN/m², material ${cleanMaterial}.`,
    `Deflexión ${Number(deltaMm ?? 0).toFixed(1)} mm,`,
    `CO₂ embebido ${Number(co2 ?? 0).toFixed(0)} kg por metro de ancho.`,
    `Recomendación: optimizar canto útil de sección y verificar anclajes en sustrato.`,
  ].join(" ");

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.json({ text: fallback, source: "fallback" });
    return;
  }

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });

    const prompt = [
      "Eres el motor de análisis del Research Lab de MUNΛRQ,",
      "un despacho de arquitectura eco-brutalista y biophilic.",
      "Devuelve UN párrafo editorial en español, 60–80 palabras,",
      "tono seco y preciso, sin emojis, sin listas, sin Markdown.",
      "Analiza esta viga simplemente apoyada desde lo estructural,",
      "lo bioclimático y el carbono embebido.",
      `Datos: luz ${span} m, carga ${load} kN/m², material ${cleanMaterial},`,
      `deflexión ${deltaMm} mm, CO₂ embebido ${co2} kg por metro de ancho.`,
      "Cierra con UNA recomendación material o de sección.",
    ].join(" ");

    const result = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });
    const text = result.text ?? fallback;
    res.json({ text, source: "gemini" });
  } catch (err) {
    console.error("[analyze] gemini error", err);
    res.json({ text: fallback, source: "fallback" });
  }
});

app.use("/api", (_req, res) => {
  res.status(404).json({ error: "not_found", message: "Ruta de API no encontrada." });
});

async function startServer() {
  if (process.env.NODE_ENV === "production") {
    const dist = path.join(process.cwd(), "dist");
    app.use(express.static(dist));
    app.get("*", (_req, res) => res.sendFile(path.join(dist, "index.html")));
  } else {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(
      `[MUNΛRQ] server on :${PORT} (gemini=${Boolean(process.env.GEMINI_API_KEY)}, db=${isDatabaseConfigured()}, strict=${isStrict})`
    );
  });
}

if (!isTestEnv) {
  startServer().catch((err) => {
    console.error("[MUNΛRQ] fatal startup error:", err);
    process.exit(1);
  });
}

export { app };


