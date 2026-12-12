import { authFetch } from "@/lib/firebase";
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
} from "@/core/types/platform";

export interface AdminProfileResponse {
  authenticated: boolean;
  isAdmin: boolean;
  user: {
    uid: string;
    email: string;
    name: string | null;
    role: string;
  };
}

export interface AdminCmsPayload extends CmsBootstrapPayload {
  leads: RfpLeadRecord[];
}

export async function fetchCmsBootstrap(): Promise<CmsBootstrapPayload> {
  const res = await fetch("/api/cms/bootstrap");
  if (!res.ok) {
    throw new Error(`Error al cargar plataforma (${res.status})`);
  }
  return res.json();
}

export async function fetchAdminMe(): Promise<AdminProfileResponse> {
  const res = await authFetch("/api/admin/me");
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Error al verificar sesión");
  return data;
}

export async function fetchAdminCms(): Promise<AdminCmsPayload> {
  const res = await authFetch("/api/admin/cms");
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "No se pudo cargar el CMS");
  return data;
}

async function adminRequest(
  url: string,
  method: "PUT" | "DELETE" | "PATCH",
  body?: unknown
) {
  const res = await authFetch(url, {
    method,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || `Error HTTP ${res.status}`);
  }
  return data;
}

export const adminApi = {
  saveProject: (project: ProjectItem) =>
    adminRequest("/api/admin/projects", "PUT", project),
  deleteProject: (slug: string) =>
    adminRequest(`/api/admin/projects/${encodeURIComponent(slug)}`, "DELETE"),

  saveResearch: (article: ResearchArticle) =>
    adminRequest("/api/admin/research", "PUT", article),
  deleteResearch: (slug: string) =>
    adminRequest(`/api/admin/research/${encodeURIComponent(slug)}`, "DELETE"),

  saveModule: (mod: MunarqModule) =>
    adminRequest("/api/admin/modules", "PUT", mod),
  deleteModule: (slug: string) =>
    adminRequest(`/api/admin/modules/${encodeURIComponent(slug)}`, "DELETE"),

  saveResource: (resource: ResourceItem) =>
    adminRequest("/api/admin/resources", "PUT", resource),
  deleteResource: (slug: string) =>
    adminRequest(`/api/admin/resources/${encodeURIComponent(slug)}`, "DELETE"),

  saveMedia: (asset: MediaAssetItem) =>
    adminRequest("/api/admin/media", "PUT", asset),
  deleteMedia: (key: string) =>
    adminRequest(`/api/admin/media/${encodeURIComponent(key)}`, "DELETE"),

  saveNavigation: (items: NavItemConfig[]) =>
    adminRequest("/api/admin/settings/navigation", "PUT", { items }),
  saveHomepage: (settings: HomepageSettings) =>
    adminRequest("/api/admin/settings/homepage", "PUT", settings),

  updateLeadStatus: (referenceId: string, status: string) =>
    adminRequest(`/api/admin/leads/${encodeURIComponent(referenceId)}`, "PATCH", {
      status,
    }),
};
