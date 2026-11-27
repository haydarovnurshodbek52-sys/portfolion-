import { z } from "zod";

const httpUrl = z.string().url().max(2048).refine((value) => {
  const protocol = new URL(value).protocol;
  return protocol === "http:" || protocol === "https:";
});
const optionalUrl = z.union([z.literal(""), httpUrl]).optional().transform((value) => value || null);
const localizedValue = z.union([z.string().max(10000), z.array(z.string().max(3000)).max(50)]);
const translationLocales = z.object({ uz: localizedValue.optional(), ru: localizedValue.optional(), en: localizedValue.optional() }).strict();
const translationsSchema = z.record(z.string().max(80), translationLocales).optional();

export const loginSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(200),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2).max(120),
  contact: z.string().trim().min(3).max(120),
  email: z.union([z.literal(""), z.string().email().max(254)]).optional().transform((value) => value || null),
  service: z.string().trim().max(120).optional().default(""),
  message: z.string().trim().min(10).max(3000),
  budget: z.string().trim().max(120).optional(),
  deadline: z.string().trim().max(120).optional(),
  locale: z.enum(["uz", "ru", "en"]).default("uz"),
  website: z.string().max(0).optional(),
});

export const projectSchema = z.object({
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(120),
  title: z.string().trim().min(2).max(160),
  summary: z.string().trim().min(5).max(500),
  description: z.string().trim().max(10000).default(""),
  problem: z.string().trim().max(3000).default(""),
  solution: z.string().trim().max(3000).default(""),
  category: z.string().trim().min(1).max(80).default("Web"),
  technologies: z.array(z.string().trim().min(1).max(50)).max(30).default([]),
  galleryUrls: z.array(httpUrl).max(20).default([]),
  translations: translationsSchema,
  demoUrl: optionalUrl,
  githubUrl: optionalUrl,
  coverUrl: optionalUrl,
  featured: z.boolean().default(false),
  published: z.boolean().default(false),
  sortOrder: z.number().int().min(0).max(10000).default(0),
});

export const serviceSchema = z.object({
  title: z.string().trim().min(2).max(160),
  description: z.string().trim().min(5).max(1000),
  icon: z.string().trim().max(60).default("sparkles"),
  features: z.array(z.string().trim().min(1).max(200)).max(20).default([]),
  translations: translationsSchema,
  price: z.string().trim().max(120).optional().transform((value) => value || null),
  published: z.boolean().default(true),
  sortOrder: z.number().int().min(0).max(10000).default(0),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2).max(80),
  translations: translationsSchema,
  sortOrder: z.number().int().min(0).max(10000).default(0),
});

export const skillSchema = z.object({
  name: z.string().trim().min(1).max(80),
  icon: z.string().trim().max(300).optional().transform((value) => value || null),
  description: z.string().trim().max(500).default(""),
  translations: translationsSchema,
  level: z.number().int().min(0).max(100).nullable().optional(),
  sortOrder: z.number().int().min(0).max(10000).default(0),
  categoryId: z.string().cuid(),
});

export const testimonialSchema = z.object({
  clientName: z.string().trim().min(2).max(120),
  company: z.string().trim().max(160).optional().transform((value) => value || null),
  avatarUrl: optionalUrl,
  quote: z.string().trim().min(10).max(2000),
  translations: translationsSchema,
  projectId: z.union([z.literal(""), z.string().cuid()]).optional().transform((value) => value || null),
  visible: z.boolean().default(false),
  sortOrder: z.number().int().min(0).max(10000).default(0),
});

export const settingsSchema = z.object({
  siteName: z.string().trim().min(2).max(120),
  logoText: z.string().trim().max(24),
  heroTitle: z.string().trim().min(2).max(240),
  heroDescription: z.string().trim().max(1200),
  aboutText: z.string().trim().max(6000),
  profileImageUrl: optionalUrl,
  heroBackgroundUrl: optionalUrl,
  accentColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  darkModeEnabled: z.boolean(),
  footerText: z.string().trim().max(500),
  seoTitle: z.string().trim().max(160),
  seoDescription: z.string().trim().max(320),
  address: z.string().trim().max(300).optional().transform((value) => value || null),
  email: z.union([z.literal(""), z.string().email().max(254)]).optional().transform((value) => value || null),
  telegram: optionalUrl,
  phone: z.string().trim().max(60).optional().transform((value) => value || null),
  github: optionalUrl,
  instagram: optionalUrl,
  translations: translationsSchema,
});

export const socialLinkSchema = z.object({
  label: z.string().trim().min(2).max(80),
  url: httpUrl,
  icon: z.string().trim().max(60).default("link"),
  translations: translationsSchema,
  sortOrder: z.number().int().min(0).max(10000).default(0),
});