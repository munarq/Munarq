import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export interface ProjectMaterialRow {
  name: string;
  origin: string;
  role: string;
  co2?: string;
}

export interface ResourceSpecRow {
  label: string;
  value: string;
}

export interface NavItemConfig {
  id: string;
  label: string;
  path: string;
  visible: boolean;
  order: number;
}

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  uid: text("uid").notNull().unique(),
  email: text("email").notNull(),
  name: text("name"),
  role: text("role").notNull().default("viewer"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const projects = pgTable("projects", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  indexLabel: text("index_label").notNull(),
  title: text("title").notNull(),
  location: text("location").notNull(),
  year: text("year").notNull(),
  type: text("type").notNull(),
  area: text("area").notNull(),
  coords: text("coords").notNull(),
  imageKey: text("image_key").notNull(),
  size: text("size").notNull().default("half"),
  description: text("description").notNull(),
  system: text("system").notNull(),
  carbonMetric: text("carbon_metric").notNull(),
  materialsJson: jsonb("materials_json").$type<ProjectMaterialRow[]>().notNull().default([]),
  datum: text("datum").notNull(),
  span: text("span").notNull(),
  crujia: text("crujia").notNull(),
  height: text("height").notNull(),
  levels: text("levels").notNull(),
  featured: boolean("featured").notNull().default(true),
  status: text("status").notNull().default("PUBLISHED"),
  sortOrder: integer("sort_order").notNull().default(0),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const researchArticles = pgTable("research_articles", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  indexLabel: text("index_label").notNull(),
  title: text("title").notNull(),
  discipline: text("discipline").notNull(),
  summary: text("summary").notNull(),
  body: text("body").notNull(),
  author: text("author").notNull().default("MUNΛRQ Lab"),
  publishedDate: text("published_date").notNull(),
  readTime: text("read_time").notNull().default("6 min"),
  documentUrl: text("document_url"),
  imageKey: text("image_key"),
  featured: boolean("featured").notNull().default(true),
  status: text("status").notNull().default("PUBLISHED"),
  sortOrder: integer("sort_order").notNull().default(0),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const modules = pgTable("modules", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(),
  version: text("version").notNull(),
  status: text("status").notNull().default("PUBLISHED"),
  thumbnail: text("thumbnail").notNull().default(""),
  route: text("route").notNull(),
  integrationType: text("integration_type").notNull().default("native"),
  nativeComponentKey: text("native_component_key"),
  externalUrl: text("external_url"),
  compatibilityJson: jsonb("compatibility_json").$type<string[]>().notNull().default([]),
  documentation: text("documentation").notNull().default(""),
  releaseDate: text("release_date").notNull(),
  featured: boolean("featured").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const resources = pgTable("resources", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  indexLabel: text("index_label").notNull(),
  format: text("format").notNull(),
  status: text("status").notNull().default("coming-soon"),
  title: text("title").notNull(),
  subtitle: text("subtitle").notNull(),
  description: text("description").notNull(),
  version: text("version").notNull(),
  priceMxn: integer("price_mxn").notNull().default(0),
  specsJson: jsonb("specs_json").$type<ResourceSpecRow[]>().notNull().default([]),
  imageKey: text("image_key"),
  paymentLink: text("payment_link").notNull().default(""),
  waitlistEmail: text("waitlist_email").notNull().default("munarq.studio@gmail.com"),
  sortOrder: integer("sort_order").notNull().default(0),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const mediaAssets = pgTable("media_assets", {
  id: serial("id").primaryKey(),
  key: text("key").notNull().unique(),
  title: text("title").notNull(),
  category: text("category").notNull().default("architecture"),
  url: text("url").notNull(),
  altText: text("alt_text").notNull(),
  aspectRatio: text("aspect_ratio").notNull().default("16:9"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const siteSettings = pgTable("site_settings", {
  id: serial("id").primaryKey(),
  key: text("key").notNull().unique(),
  valueJson: jsonb("value_json").$type<Record<string, unknown>>().notNull(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const rfpLeads = pgTable("rfp_leads", {
  id: serial("id").primaryKey(),
  referenceId: text("reference_id").notNull().unique(),
  clientName: text("client_name").notNull(),
  clientEmail: text("client_email").notNull(),
  clientPhone: text("client_phone"),
  typology: text("typology").notNull(),
  areaM2: integer("area_m2").notNull(),
  zone: text("zone"),
  tectonicSystem: text("tectonic_system"),
  timeline: text("timeline"),
  environmentalObjective: text("environmental_objective"),
  siteLocationNotes: text("site_location_notes"),
  isCorporateEmail: boolean("is_corporate_email").notNull().default(false),
  status: text("status").notNull().default("new"),
  createdAt: timestamp("created_at").defaultNow(),
});
