import { asc, desc, eq, sql } from "drizzle-orm";
import { db, isDatabaseConfigured } from "./index.ts";
import {
  mediaAssets,
  modules,
  projects,
  researchArticles,
  resources,
  rfpLeads,
  siteSettings,
  users,
} from "./schema.ts";
import {
  DEFAULT_HOMEPAGE_SETTINGS,
  DEFAULT_MEDIA_ASSETS,
  DEFAULT_MODULES,
  DEFAULT_NAVIGATION,
  DEFAULT_PROJECTS,
  DEFAULT_RESEARCH,
  DEFAULT_RESOURCES,
  getDefaultCmsBootstrap,
} from "../cms/seedDefaults.ts";
import type {
  CmsBootstrapPayload,
  HomepageSettings,
  MediaAssetItem,
  MunarqModule,
  NavItemConfig,
  ProjectItem,
  ResearchArticle,
  ResourceItem,
  RfpLeadRecord,
} from "../core/types/platform.ts";
import { isConfiguredAdminEmail } from "../middleware/auth.ts";

let seedPromise: Promise<void> | null = null;

function wrapDbError(context: string, error: unknown): Error {
  console.error(`[db] ${context}:`, error);
  return new Error("Error al consultar la base de datos de MUNΛRQ.", {
    cause: error,
  });
}

export function sanitizeSafeUrl(value: unknown, allowEmpty = true): string {
  if (typeof value !== "string") return allowEmpty ? "" : "/";
  const trimmed = value.trim();
  if (!trimmed) return allowEmpty ? "" : "/";
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed;
  if (trimmed.startsWith("asset:")) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
  } catch {
    return allowEmpty ? "" : "/";
  }
  return allowEmpty ? "" : "/";
}

export async function getOrCreateUser(
  uid: string,
  email: string,
  name?: string | null
) {
  const role = isConfiguredAdminEmail(email) ? "admin" : "viewer";
  if (!isDatabaseConfigured()) {
    return { id: 0, uid, email, name: name ?? null, role };
  }
  try {
    const result = await db
      .insert(users)
      .values({ uid, email: email.toLowerCase(), name: name ?? null, role })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email: email.toLowerCase(),
          name: name ?? null,
          role,
        },
      })
      .returning();
    return result[0];
  } catch (error) {
    throw wrapDbError("getOrCreateUser", error);
  }
}

export async function ensureCmsSeeded(): Promise<void> {
  if (!isDatabaseConfigured()) return;
  if (!seedPromise) {
    seedPromise = (async () => {
      try {
        const countRes = await db
          .select({ count: sql<number>`count(*)::int` })
          .from(projects);
        const existingCount = countRes[0]?.count ?? 0;

        if (existingCount === 0) {
          await db.insert(projects).values(
            DEFAULT_PROJECTS.map((p) => ({
              slug: p.slug,
              indexLabel: p.index,
              title: p.title,
              location: p.location,
              year: p.year,
              type: p.type,
              area: p.area,
              coords: p.coords,
              imageKey: p.imageKey,
              size: p.size,
              description: p.description,
              system: p.system,
              carbonMetric: p.carbonMetric,
              materialsJson: p.materials,
              datum: p.datum,
              span: p.span,
              crujia: p.crujia,
              height: p.height,
              levels: p.levels,
              featured: p.featured,
              status: p.status,
              sortOrder: p.sortOrder,
            }))
          ).onConflictDoNothing();
        }

        const modCount = await db
          .select({ count: sql<number>`count(*)::int` })
          .from(modules);
        if ((modCount[0]?.count ?? 0) === 0) {
          await db.insert(modules).values(
            DEFAULT_MODULES.map((m) => ({
              slug: m.slug,
              name: m.name,
              description: m.description,
              category: m.category,
              version: m.version,
              status: m.status,
              thumbnail: m.thumbnail,
              route: m.route,
              integrationType: m.integrationType,
              nativeComponentKey: m.nativeComponentKey ?? null,
              externalUrl: m.externalUrl ?? null,
              compatibilityJson: m.compatibility ?? [],
              documentation: m.documentation ?? "",
              releaseDate: m.releaseDate ?? "2026-10-01",
              featured: m.featured ?? true,
              sortOrder: m.sortOrder ?? 0,
            }))
          ).onConflictDoNothing();
        }

        const resCount = await db
          .select({ count: sql<number>`count(*)::int` })
          .from(researchArticles);
        if ((resCount[0]?.count ?? 0) === 0) {
          await db.insert(researchArticles).values(
            DEFAULT_RESEARCH.map((r) => ({
              slug: r.slug,
              indexLabel: r.index,
              title: r.title,
              discipline: r.discipline,
              summary: r.summary,
              body: r.body,
              author: r.author,
              publishedDate: r.publishedDate,
              readTime: r.readTime,
              documentUrl: r.documentUrl ?? null,
              imageKey: r.imageKey ?? null,
              featured: r.featured,
              status: r.status,
              sortOrder: r.sortOrder,
            }))
          ).onConflictDoNothing();
        }

        const prodCount = await db
          .select({ count: sql<number>`count(*)::int` })
          .from(resources);
        if ((prodCount[0]?.count ?? 0) === 0) {
          await db.insert(resources).values(
            DEFAULT_RESOURCES.map((item) => ({
              slug: item.slug,
              indexLabel: item.index,
              format: item.format,
              status: item.status,
              title: item.title,
              subtitle: item.subtitle,
              description: item.description,
              version: item.version,
              priceMxn: item.priceMXN,
              specsJson: item.specs,
              imageKey: item.imageKey ?? null,
              paymentLink: item.paymentLink,
              waitlistEmail: item.waitlistEmail,
              sortOrder: item.sortOrder,
            }))
          ).onConflictDoNothing();
        }

        const mediaCount = await db
          .select({ count: sql<number>`count(*)::int` })
          .from(mediaAssets);
        if ((mediaCount[0]?.count ?? 0) === 0) {
          await db.insert(mediaAssets).values(
            DEFAULT_MEDIA_ASSETS.map((a) => ({
              key: a.key,
              title: a.title,
              category: a.category,
              url: a.url,
              altText: a.altText,
              aspectRatio: a.aspectRatio,
            }))
          ).onConflictDoNothing();
        }

        const settingsCount = await db
          .select({ count: sql<number>`count(*)::int` })
          .from(siteSettings);
        if ((settingsCount[0]?.count ?? 0) === 0) {
          await db.insert(siteSettings).values([
            {
              key: "navigation",
              valueJson: { items: DEFAULT_NAVIGATION },
            },
            {
              key: "homepage",
              valueJson: DEFAULT_HOMEPAGE_SETTINGS as unknown as Record<string, unknown>,
            },
          ]).onConflictDoNothing();
        }
      } catch (err) {
        seedPromise = null;
        throw wrapDbError("ensureCmsSeeded", err);
      }
    })();
  }
  return seedPromise;
}

function mapProjectRow(row: typeof projects.$inferSelect): ProjectItem {
  return {
    id: row.id,
    slug: row.slug,
    index: row.indexLabel,
    title: row.title,
    location: row.location,
    year: row.year,
    type: row.type,
    area: row.area,
    coords: row.coords,
    imageKey: row.imageKey,
    size: row.size === "wide" ? "wide" : "half",
    description: row.description,
    system: row.system,
    carbonMetric: row.carbonMetric,
    materials: row.materialsJson ?? [],
    datum: row.datum,
    span: row.span,
    crujia: row.crujia,
    height: row.height,
    levels: row.levels,
    featured: row.featured,
    status: (row.status as ProjectItem["status"]) || "PUBLISHED",
    sortOrder: row.sortOrder,
  };
}

function mapResearchRow(row: typeof researchArticles.$inferSelect): ResearchArticle {
  return {
    id: row.id,
    slug: row.slug,
    index: row.indexLabel,
    title: row.title,
    discipline: (row.discipline as ResearchArticle["discipline"]) || "MATERIALS",
    summary: row.summary,
    body: row.body,
    author: row.author,
    publishedDate: row.publishedDate,
    readTime: row.readTime,
    documentUrl: row.documentUrl,
    imageKey: row.imageKey,
    featured: row.featured,
    status: (row.status as ResearchArticle["status"]) || "PUBLISHED",
    sortOrder: row.sortOrder,
  };
}

function mapModuleRow(row: typeof modules.$inferSelect): MunarqModule {
  return {
    id: String(row.id),
    slug: row.slug,
    name: row.name,
    description: row.description,
    category: (row.category as MunarqModule["category"]) || "STRUCTURAL",
    version: row.version,
    status: (row.status as MunarqModule["status"]) || "PUBLISHED",
    thumbnail: row.thumbnail,
    route: row.route,
    integrationType: (row.integrationType as MunarqModule["integrationType"]) || "native",
    nativeComponentKey: row.nativeComponentKey,
    externalUrl: row.externalUrl,
    compatibility: row.compatibilityJson ?? [],
    documentation: row.documentation,
    releaseDate: row.releaseDate,
    featured: row.featured,
    sortOrder: row.sortOrder,
  };
}

function mapResourceRow(row: typeof resources.$inferSelect): ResourceItem {
  return {
    id: row.id,
    slug: row.slug,
    index: row.indexLabel,
    format: (row.format as ResourceItem["format"]) || "DOCUMENTO",
    status: (row.status as ResourceItem["status"]) || "coming-soon",
    title: row.title,
    subtitle: row.subtitle,
    description: row.description,
    version: row.version,
    priceMXN: row.priceMxn,
    specs: row.specsJson ?? [],
    imageKey: row.imageKey,
    paymentLink: row.paymentLink,
    waitlistEmail: row.waitlistEmail,
    sortOrder: row.sortOrder,
  };
}

export async function getCmsBootstrap(includeUnpublished = false): Promise<CmsBootstrapPayload> {
  if (!isDatabaseConfigured()) {
    return getDefaultCmsBootstrap();
  }
  await ensureCmsSeeded();
  try {
    const [projRows, resRows, modRows, prodRows, mediaRows, settingRows] =
      await Promise.all([
        db.select().from(projects).orderBy(asc(projects.sortOrder), asc(projects.id)),
        db.select().from(researchArticles).orderBy(asc(researchArticles.sortOrder), asc(researchArticles.id)),
        db.select().from(modules).orderBy(asc(modules.sortOrder), asc(modules.id)),
        db.select().from(resources).orderBy(asc(resources.sortOrder), asc(resources.id)),
        db.select().from(mediaAssets).orderBy(asc(mediaAssets.id)),
        db.select().from(siteSettings),
      ]);

    const allProjects = projRows.map(mapProjectRow);
    const allResearch = resRows.map(mapResearchRow);
    const allModules = modRows.map(mapModuleRow);
    const allResources = prodRows.map(mapResourceRow);
    const allMedia: MediaAssetItem[] = mediaRows.map((m) => ({
      id: m.id,
      key: m.key,
      title: m.title,
      category: m.category,
      url: m.url,
      altText: m.altText,
      aspectRatio: m.aspectRatio,
    }));

    const navSetting = settingRows.find((s) => s.key === "navigation")?.valueJson as
      | { items?: NavItemConfig[] }
      | undefined;
    const homeSetting = settingRows.find((s) => s.key === "homepage")?.valueJson as
      | HomepageSettings
      | undefined;

    return {
      projects: includeUnpublished
        ? allProjects
        : allProjects.filter((p) => p.status === "PUBLISHED"),
      research: includeUnpublished
        ? allResearch
        : allResearch.filter((r) => r.status === "PUBLISHED"),
      modules: includeUnpublished
        ? allModules
        : allModules.filter((m) => m.status === "PUBLISHED" || m.status === "BETA"),
      resources: includeUnpublished
        ? allResources
        : allResources.filter((r) => r.status !== "archived"),
      media: allMedia,
      navigation: (navSetting?.items ?? DEFAULT_NAVIGATION)
        .slice()
        .sort((a, b) => a.order - b.order),
      homepage: { ...DEFAULT_HOMEPAGE_SETTINGS, ...(homeSetting ?? {}) },
    };
  } catch (error) {
    throw wrapDbError("getCmsBootstrap", error);
  }
}

export async function upsertProject(input: ProjectItem): Promise<ProjectItem> {
  try {
    const payload = {
      slug: input.slug.trim().toLowerCase(),
      indexLabel: input.index.trim() || "01",
      title: input.title.trim(),
      location: input.location.trim(),
      year: input.year.trim(),
      type: input.type.trim(),
      area: input.area.trim(),
      coords: input.coords.trim(),
      imageKey: input.imageKey.trim() || "casa-estrato",
      size: input.size === "wide" ? "wide" : "half",
      description: input.description.trim(),
      system: input.system.trim(),
      carbonMetric: input.carbonMetric.trim(),
      materialsJson: input.materials ?? [],
      datum: input.datum.trim(),
      span: input.span.trim(),
      crujia: input.crujia.trim(),
      height: input.height.trim(),
      levels: input.levels.trim(),
      featured: Boolean(input.featured),
      status: input.status || "PUBLISHED",
      sortOrder: Number(input.sortOrder ?? 0),
      updatedAt: new Date(),
    };
    const rows = await db
      .insert(projects)
      .values(payload)
      .onConflictDoUpdate({
        target: projects.slug,
        set: payload,
      })
      .returning();
    return mapProjectRow(rows[0]);
  } catch (error) {
    throw wrapDbError("upsertProject", error);
  }
}

export async function deleteProjectBySlug(slug: string): Promise<void> {
  try {
    await db.delete(projects).where(eq(projects.slug, slug));
  } catch (error) {
    throw wrapDbError("deleteProjectBySlug", error);
  }
}

export async function upsertResearch(input: ResearchArticle): Promise<ResearchArticle> {
  try {
    const payload = {
      slug: input.slug.trim().toLowerCase(),
      indexLabel: input.index.trim() || "01",
      title: input.title.trim(),
      discipline: input.discipline,
      summary: input.summary.trim(),
      body: input.body.trim(),
      author: input.author.trim() || "MUNΛRQ Lab",
      publishedDate: input.publishedDate.trim(),
      readTime: input.readTime.trim() || "5 min",
      documentUrl: sanitizeSafeUrl(input.documentUrl, true) || null,
      imageKey: input.imageKey?.trim() || null,
      featured: Boolean(input.featured),
      status: input.status || "PUBLISHED",
      sortOrder: Number(input.sortOrder ?? 0),
      updatedAt: new Date(),
    };
    const rows = await db
      .insert(researchArticles)
      .values(payload)
      .onConflictDoUpdate({
        target: researchArticles.slug,
        set: payload,
      })
      .returning();
    return mapResearchRow(rows[0]);
  } catch (error) {
    throw wrapDbError("upsertResearch", error);
  }
}

export async function deleteResearchBySlug(slug: string): Promise<void> {
  try {
    await db.delete(researchArticles).where(eq(researchArticles.slug, slug));
  } catch (error) {
    throw wrapDbError("deleteResearchBySlug", error);
  }
}

export async function upsertModule(input: MunarqModule): Promise<MunarqModule> {
  try {
    const cleanSlug = input.slug.trim().toLowerCase();
    const payload = {
      slug: cleanSlug,
      name: input.name.trim(),
      description: input.description.trim(),
      category: input.category,
      version: input.version.trim(),
      status: input.status,
      thumbnail: input.thumbnail?.trim() || "practice-concrete",
      route: `/tools/${cleanSlug}`,
      integrationType: input.integrationType || "native",
      nativeComponentKey: input.nativeComponentKey?.trim() || null,
      externalUrl: sanitizeSafeUrl(input.externalUrl, true) || null,
      compatibilityJson: Array.isArray(input.compatibility) ? input.compatibility : [],
      documentation: input.documentation?.trim() || "",
      releaseDate: input.releaseDate?.trim() || new Date().toISOString().slice(0, 10),
      featured: Boolean(input.featured ?? true),
      sortOrder: Number(input.sortOrder ?? 0),
      updatedAt: new Date(),
    };
    const rows = await db
      .insert(modules)
      .values(payload)
      .onConflictDoUpdate({
        target: modules.slug,
        set: payload,
      })
      .returning();
    return mapModuleRow(rows[0]);
  } catch (error) {
    throw wrapDbError("upsertModule", error);
  }
}

export async function deleteModuleBySlug(slug: string): Promise<void> {
  try {
    await db.delete(modules).where(eq(modules.slug, slug));
  } catch (error) {
    throw wrapDbError("deleteModuleBySlug", error);
  }
}

export async function upsertResource(input: ResourceItem): Promise<ResourceItem> {
  try {
    const payload = {
      slug: input.slug.trim().toLowerCase(),
      indexLabel: input.index.trim() || "01",
      format: input.format,
      status: input.status,
      title: input.title.trim(),
      subtitle: input.subtitle.trim(),
      description: input.description.trim(),
      version: input.version.trim(),
      priceMxn: Math.max(0, Math.round(Number(input.priceMXN ?? 0))),
      specsJson: Array.isArray(input.specs) ? input.specs : [],
      imageKey: input.imageKey?.trim() || null,
      paymentLink: sanitizeSafeUrl(input.paymentLink, true),
      waitlistEmail: input.waitlistEmail?.trim() || "munarq.studio@gmail.com",
      sortOrder: Number(input.sortOrder ?? 0),
      updatedAt: new Date(),
    };
    const rows = await db
      .insert(resources)
      .values(payload)
      .onConflictDoUpdate({
        target: resources.slug,
        set: payload,
      })
      .returning();
    return mapResourceRow(rows[0]);
  } catch (error) {
    throw wrapDbError("upsertResource", error);
  }
}

export async function deleteResourceBySlug(slug: string): Promise<void> {
  try {
    await db.delete(resources).where(eq(resources.slug, slug));
  } catch (error) {
    throw wrapDbError("deleteResourceBySlug", error);
  }
}

export async function upsertMediaAsset(input: MediaAssetItem): Promise<MediaAssetItem> {
  try {
    const payload = {
      key: input.key.trim().toLowerCase(),
      title: input.title.trim(),
      category: input.category.trim() || "architecture",
      url: sanitizeSafeUrl(input.url, false),
      altText: input.altText.trim(),
      aspectRatio: input.aspectRatio.trim() || "16:9",
    };
    const rows = await db
      .insert(mediaAssets)
      .values(payload)
      .onConflictDoUpdate({
        target: mediaAssets.key,
        set: payload,
      })
      .returning();
    const row = rows[0];
    return {
      id: row.id,
      key: row.key,
      title: row.title,
      category: row.category,
      url: row.url,
      altText: row.altText,
      aspectRatio: row.aspectRatio,
    };
  } catch (error) {
    throw wrapDbError("upsertMediaAsset", error);
  }
}

export async function deleteMediaAssetByKey(key: string): Promise<void> {
  try {
    await db.delete(mediaAssets).where(eq(mediaAssets.key, key));
  } catch (error) {
    throw wrapDbError("deleteMediaAssetByKey", error);
  }
}

export async function saveSiteSetting(
  key: "navigation" | "homepage",
  valueJson: Record<string, unknown>
): Promise<void> {
  try {
    await db
      .insert(siteSettings)
      .values({ key, valueJson, updatedAt: new Date() })
      .onConflictDoUpdate({
        target: siteSettings.key,
        set: { valueJson, updatedAt: new Date() },
      });
  } catch (error) {
    throw wrapDbError("saveSiteSetting", error);
  }
}

export async function insertRfpLeadDb(lead: RfpLeadRecord): Promise<void> {
  if (!isDatabaseConfigured()) return;
  try {
    await db.insert(rfpLeads).values({
      referenceId: lead.referenceId,
      clientName: lead.clientName,
      clientEmail: lead.clientEmail,
      clientPhone: lead.clientPhone ?? null,
      typology: lead.typology,
      areaM2: lead.areaM2,
      zone: lead.zone ?? null,
      tectonicSystem: lead.tectonicSystem ?? null,
      timeline: lead.timeline ?? null,
      environmentalObjective: lead.environmentalObjective ?? null,
      siteLocationNotes: lead.siteLocationNotes ?? null,
      isCorporateEmail: lead.isCorporateEmail,
      status: lead.status,
    });
  } catch (error) {
    throw wrapDbError("insertRfpLeadDb", error);
  }
}

export async function listRfpLeadsDb(): Promise<RfpLeadRecord[]> {
  if (!isDatabaseConfigured()) return [];
  try {
    const rows = await db
      .select()
      .from(rfpLeads)
      .orderBy(desc(rfpLeads.createdAt))
      .limit(100);
    return rows.map((r) => ({
      id: r.id,
      referenceId: r.referenceId,
      clientName: r.clientName,
      clientEmail: r.clientEmail,
      clientPhone: r.clientPhone,
      typology: r.typology,
      areaM2: r.areaM2,
      zone: r.zone,
      tectonicSystem: r.tectonicSystem,
      timeline: r.timeline,
      environmentalObjective: r.environmentalObjective,
      siteLocationNotes: r.siteLocationNotes,
      isCorporateEmail: r.isCorporateEmail,
      status: r.status,
      createdAt: r.createdAt?.toISOString(),
    }));
  } catch (error) {
    throw wrapDbError("listRfpLeadsDb", error);
  }
}

export async function updateRfpLeadStatusDb(
  referenceId: string,
  status: string
): Promise<void> {
  try {
    await db
      .update(rfpLeads)
      .set({ status })
      .where(eq(rfpLeads.referenceId, referenceId));
  } catch (error) {
    throw wrapDbError("updateRfpLeadStatusDb", error);
  }
}
