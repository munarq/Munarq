export type ModuleCategory =
  | "BIM"
  | "STRUCTURAL"
  | "ENVIRONMENTAL"
  | "COMPUTATIONAL";

export type ModuleStatus = "DRAFT" | "BETA" | "PUBLISHED" | "ARCHIVED";

export type ModuleIntegrationType = "native" | "embedded" | "external";

export interface MunarqModule {
  id: string;
  slug: string;
  name: string;
  description: string;
  category: ModuleCategory;
  version: string;
  status: ModuleStatus;
  thumbnail: string;
  route: string;
  integrationType: ModuleIntegrationType;
  nativeComponentKey?: string | null;
  externalUrl?: string | null;
  compatibility?: string[];
  documentation?: string;
  releaseDate?: string;
  featured?: boolean;
  sortOrder?: number;
}

export interface ProjectMaterial {
  name: string;
  origin: string;
  role: string;
  co2?: string;
}

export interface ProjectItem {
  id?: number;
  slug: string;
  index: string;
  title: string;
  location: string;
  year: string;
  type: string;
  area: string;
  coords: string;
  imageKey: string;
  size: "wide" | "half";
  description: string;
  system: string;
  carbonMetric: string;
  materials: ProjectMaterial[];
  datum: string;
  span: string;
  crujia: string;
  height: string;
  levels: string;
  featured: boolean;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  sortOrder: number;
}

export type ResearchDiscipline =
  | "ECOLOGY"
  | "MATERIALS"
  | "COMPUTATIONAL"
  | "BIOCLIMATIC";

export interface ResearchArticle {
  id?: number;
  slug: string;
  index: string;
  title: string;
  discipline: ResearchDiscipline;
  summary: string;
  body: string;
  author: string;
  publishedDate: string;
  readTime: string;
  documentUrl?: string | null;
  imageKey?: string | null;
  featured: boolean;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  sortOrder: number;
}

export type ResourceFormat = "EXCEL" | "BIM" | "WEB TOOL" | "DOCUMENTO";
export type ResourceStatus = "available" | "coming-soon" | "archived";

export interface ResourceSpec {
  label: string;
  value: string;
}

export interface ResourceItem {
  id?: number;
  slug: string;
  index: string;
  format: ResourceFormat;
  status: ResourceStatus;
  title: string;
  subtitle: string;
  description: string;
  version: string;
  priceMXN: number;
  specs: ResourceSpec[];
  imageKey?: string | null;
  paymentLink: string;
  waitlistEmail: string;
  sortOrder: number;
}

export interface MediaAssetItem {
  id?: number;
  key: string;
  title: string;
  category: string;
  url: string;
  altText: string;
  aspectRatio: string;
}

export interface NavItemConfig {
  id: string;
  label: string;
  path: string;
  visible: boolean;
  order: number;
}

export interface HomepageSettings {
  heroKicker: string;
  heroTitlePrimary: string;
  heroTitleAccent: string;
  heroTitleSuffix: string;
  heroDescription: string;
  heroImageKey: string;
  featuredProjectSlugs: string[];
  featuredModuleSlugs: string[];
  manifestoHeadline: string;
  manifestoBody: string;
  studioEmail: string;
  studioLocation: string;
}

export interface RfpLeadRecord {
  id?: number;
  referenceId: string;
  clientName: string;
  clientEmail: string;
  clientPhone?: string | null;
  typology: string;
  areaM2: number;
  zone?: string | null;
  tectonicSystem?: string | null;
  timeline?: string | null;
  environmentalObjective?: string | null;
  siteLocationNotes?: string | null;
  isCorporateEmail: boolean;
  status: string;
  createdAt?: string;
}

export interface CmsBootstrapPayload {
  projects: ProjectItem[];
  research: ResearchArticle[];
  modules: MunarqModule[];
  resources: ResourceItem[];
  media: MediaAssetItem[];
  navigation: NavItemConfig[];
  homepage: HomepageSettings;
}
