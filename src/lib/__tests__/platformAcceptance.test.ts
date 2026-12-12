import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import request from "supertest";
import { inArray } from "drizzle-orm";
import { app } from "../../../server";
import { adminAuth } from "../firebase-admin";
import { db, isDatabaseConfigured } from "../../db/index";
import { users } from "../../db/schema";

const TEST_TOKENS: Record<
  string,
  { uid: string; email: string; name: string; email_verified: boolean }
> = {
  "token-admin-1": {
    uid: "test-admin-1",
    email: "arqmoonu@gmail.com",
    name: "MUNARQ Founder",
    email_verified: true,
  },
  "token-admin-2": {
    uid: "test-admin-2",
    email: "munarq.studio@gmail.com",
    name: "MUNARQ Studio",
    email_verified: true,
  },
  "token-unverified-admin": {
    uid: "test-admin-unverified",
    email: "arqmoonu@gmail.com",
    name: "Unverified Spoof",
    email_verified: false,
  },
  "token-non-admin": {
    uid: "test-visitor-1",
    email: "visitor@external-client.org",
    name: "External Visitor",
    email_verified: true,
  },
};

describe("MUNΛRQ Platform E2E Acceptance Suite", () => {
  beforeAll(() => {
    vi.spyOn(adminAuth, "verifyIdToken").mockImplementation(async (token: string) => {
      const mockUser = TEST_TOKENS[token];
      if (!mockUser) {
        throw new Error("Invalid test token");
      }
      return mockUser as unknown as Awaited<ReturnType<typeof adminAuth.verifyIdToken>>;
    });
  });

  afterAll(async () => {
    vi.restoreAllMocks();
    if (isDatabaseConfigured()) {
      await db
        .delete(users)
        .where(inArray(users.uid, ["test-admin-1", "test-admin-2", "test-visitor-1"]))
        .catch(() => undefined);
    }
  });

  it("authorizes both studio admin accounts (arqmoonu@gmail.com and munarq.studio@gmail.com) with HTTP 200", async () => {
    for (const token of ["token-admin-1", "token-admin-2"]) {
      const meRes = await request(app)
        .get("/api/admin/me")
        .set("Authorization", `Bearer ${token}`);
      expect(meRes.status).toBe(200);
      expect(meRes.body.authenticated).toBe(true);
      expect(meRes.body.isAdmin).toBe(true);

      const cmsRes = await request(app)
        .get("/api/admin/cms")
        .set("Authorization", `Bearer ${token}`);
      expect(cmsRes.status).toBe(200);
      expect(Array.isArray(cmsRes.body.projects)).toBe(true);
      expect(Array.isArray(cmsRes.body.modules)).toBe(true);
    }
  });

  it("denies authenticated non-admin users (403 Forbidden on /api/admin/cms and mutations)", async () => {
    const meRes = await request(app)
      .get("/api/admin/me")
      .set("Authorization", "Bearer token-non-admin");
    expect(meRes.status).toBe(200);
    expect(meRes.body.authenticated).toBe(true);
    expect(meRes.body.isAdmin).toBe(false);

    const cmsRes = await request(app)
      .get("/api/admin/cms")
      .set("Authorization", "Bearer token-non-admin");
    expect(cmsRes.status).toBe(403);
    expect(cmsRes.body.error).toBe("forbidden");

    const mutRes = await request(app)
      .put("/api/admin/modules")
      .set("Authorization", "Bearer token-non-admin")
      .send({
        slug: "unauthorized-mod",
        name: "Unauthorized",
        category: "BIM",
        status: "PUBLISHED",
      });
    expect(mutRes.status).toBe(403);
  });

  it("executes full modular tool lifecycle (create BIM -> publish -> update v1.1.0 -> archive -> delete) against PostgreSQL", async () => {
    if (!isDatabaseConfigured()) return;

    const slug = "munarq-test-module";
    try {
      // 1. Create & Publish BIM external module
      const createRes = await request(app)
        .put("/api/admin/modules")
        .set("Authorization", "Bearer token-admin-1")
        .send({
          slug,
          name: "MUNΛRQ Test Module",
          description: "Módulo de prueba de integración BIM.",
          category: "BIM",
          version: "1.0.0",
          status: "PUBLISHED",
          thumbnail: "practice-concrete",
          integrationType: "external",
          externalUrl: "https://tools.munarq.studio/qto-test",
          compatibility: ["Revit 2026", "IFC 4.3"],
          documentation: "Prueba de ciclo de vida sin modificar React.",
        });
      expect(createRes.status).toBe(200);
      expect(createRes.body.ok).toBe(true);
      expect(createRes.body.module.version).toBe("1.0.0");

      // 2. Verify published module appears automatically in public bootstrap
      const pub1 = await request(app).get("/api/cms/bootstrap");
      expect(pub1.status).toBe(200);
      const found1 = pub1.body.modules.find((m: { slug: string }) => m.slug === slug);
      expect(found1).toBeDefined();
      expect(found1.category).toBe("BIM");
      expect(found1.externalUrl).toBe("https://tools.munarq.studio/qto-test");

      // 3. Update version to 1.1.0
      const updateRes = await request(app)
        .put("/api/admin/modules")
        .set("Authorization", "Bearer token-admin-2")
        .send({
          ...createRes.body.module,
          version: "1.1.0",
        });
      expect(updateRes.status).toBe(200);
      expect(updateRes.body.module.version).toBe("1.1.0");

      const pub2 = await request(app).get("/api/cms/bootstrap");
      const found2 = pub2.body.modules.find((m: { slug: string }) => m.slug === slug);
      expect(found2?.version).toBe("1.1.0");

      // 4. Archive module and verify it disappears from public catalog while remaining in admin catalog
      const archiveRes = await request(app)
        .put("/api/admin/modules")
        .set("Authorization", "Bearer token-admin-1")
        .send({
          ...updateRes.body.module,
          status: "ARCHIVED",
        });
      expect(archiveRes.status).toBe(200);

      const pub3 = await request(app).get("/api/cms/bootstrap");
      const found3 = pub3.body.modules.find((m: { slug: string }) => m.slug === slug);
      expect(found3).toBeUndefined();

      const adminList = await request(app)
        .get("/api/admin/cms")
        .set("Authorization", "Bearer token-admin-1");
      const archivedInAdmin = adminList.body.modules.find((m: { slug: string }) => m.slug === slug);
      expect(archivedInAdmin?.status).toBe("ARCHIVED");
    } finally {
      await request(app)
        .delete(`/api/admin/modules/${slug}`)
        .set("Authorization", "Bearer token-admin-1");
    }
  });

  it("creates and publishes a project and updates navigation dynamically without code changes", async () => {
    if (!isDatabaseConfigured()) return;

    const projectSlug = "munarq-acceptance-pavilion";
    const initialBoot = await request(app).get("/api/cms/bootstrap");
    const originalNav = initialBoot.body.navigation;

    try {
      const projRes = await request(app)
        .put("/api/admin/projects")
        .set("Authorization", "Bearer token-admin-1")
        .send({
          slug: projectSlug,
          index: "99",
          title: "Pabellón de Aceptación",
          location: "Oaxaca, MX",
          year: "2026",
          type: "Pabellón Experimental",
          area: "240 m²",
          coords: "17.0732° N · 96.7266° W",
          imageKey: "casa-estrato",
          size: "half",
          description: "Proyecto temporal para verificación E2E.",
          system: "Tapia armada",
          carbonMetric: "-32% CO2e",
          materials: [],
          datum: "1550 msnm",
          span: "9.0 m",
          crujia: "4.5 m",
          height: "4.2 m",
          levels: "1",
          featured: false,
          status: "PUBLISHED",
          sortOrder: 99,
        });
      expect(projRes.status).toBe(200);

      const bootAfterProj = await request(app).get("/api/cms/bootstrap");
      expect(
        bootAfterProj.body.projects.some((p: { slug: string }) => p.slug === projectSlug)
      ).toBe(true);

      const updatedNav = originalNav.map((item: { id: string; label: string }) =>
        item.id === "tools" ? { ...item, label: "Tools & Lab" } : item
      );
      const navRes = await request(app)
        .put("/api/admin/settings/navigation")
        .set("Authorization", "Bearer token-admin-1")
        .send({ items: updatedNav });
      expect(navRes.status).toBe(200);

      const bootAfterNav = await request(app).get("/api/cms/bootstrap");
      const toolsNav = bootAfterNav.body.navigation.find(
        (item: { id: string }) => item.id === "tools"
      );
      expect(toolsNav?.label).toBe("Tools & Lab");
    } finally {
      await request(app)
        .delete(`/api/admin/projects/${projectSlug}`)
        .set("Authorization", "Bearer token-admin-1");
      await request(app)
        .put("/api/admin/settings/navigation")
        .set("Authorization", "Bearer token-admin-1")
        .send({ items: originalNav });
    }
  });

  it("blocks unverified admin emails, invalid native keys, relative embedded URLs, and unsafe URL schemes", async () => {
    const unverifiedRes = await request(app)
      .get("/api/admin/cms")
      .set("Authorization", "Bearer token-unverified-admin");
    expect(unverifiedRes.status).toBe(403);
    expect(unverifiedRes.body.error).toBe("email_not_verified");

    if (!isDatabaseConfigured()) return;

    const badNative = await request(app)
      .put("/api/admin/modules")
      .set("Authorization", "Bearer token-admin-1")
      .send({
        slug: "bad-native-key",
        name: "Bad Native",
        description: "Invalid component key.",
        category: "STRUCTURAL",
        version: "1.0.0",
        status: "DRAFT",
        integrationType: "native",
        nativeComponentKey: "non-existent-component",
      });
    expect(badNative.status).toBe(400);
    expect(badNative.body.error).toBe("invalid_native_key");

    const badEmbedded = await request(app)
      .put("/api/admin/modules")
      .set("Authorization", "Bearer token-admin-1")
      .send({
        slug: "bad-embedded-same-origin",
        name: "Same Origin Embed",
        description: "Must reject internal relative paths.",
        category: "BIM",
        version: "1.0.0",
        status: "DRAFT",
        integrationType: "embedded",
        externalUrl: "/admin",
      });
    expect(badEmbedded.status).toBe(400);
    expect(badEmbedded.body.error).toBe("invalid_embedded_url");

    const mediaRes = await request(app)
      .put("/api/admin/media")
      .set("Authorization", "Bearer token-admin-1")
      .send({
        key: "xss-probe",
        title: "Probe",
        category: "architecture",
        url: "javascript:alert(1)",
        altText: "Probe",
        aspectRatio: "16:9",
      });
    expect(mediaRes.status).toBe(400);

    const modSlug = "xss-url-strip-test";
    try {
      const modRes = await request(app)
        .put("/api/admin/modules")
        .set("Authorization", "Bearer token-admin-1")
        .send({
          slug: modSlug,
          name: "XSS Strip Test",
          description: "Validates URL sanitization.",
          category: "COMPUTATIONAL",
          version: "1.0.0",
          status: "DRAFT",
          integrationType: "external",
          externalUrl: "javascript:alert(1)",
        });
      expect(modRes.status).toBe(200);
      expect(modRes.body.module.externalUrl).toBeNull();
    } finally {
      await request(app)
        .delete(`/api/admin/modules/${modSlug}`)
        .set("Authorization", "Bearer token-admin-1");
    }
  });
});
