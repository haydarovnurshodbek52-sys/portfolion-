import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
  const localizedPages: MetadataRoute.Sitemap = (["uz", "ru", "en"] as const).map((locale) => ({
    url: `${siteUrl}${locale === "uz" ? "" : `/${locale}`}/`,
    changeFrequency: "weekly",
    priority: locale === "uz" ? 1 : 0.9,
  }));

  try {
    const projects = await prisma.project.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } });
    localizedPages.push(...projects.flatMap((project) => (["uz", "ru", "en"] as const).map((locale) => ({
      url: `${siteUrl}${locale === "uz" ? "" : `/${locale}`}/projects/${project.slug}`,
      lastModified: project.updatedAt,
      changeFrequency: "monthly" as const,
      priority: locale === "uz" ? 0.7 : 0.65,
    }))));
  } catch {
    return localizedPages;
  }

  return localizedPages;
}