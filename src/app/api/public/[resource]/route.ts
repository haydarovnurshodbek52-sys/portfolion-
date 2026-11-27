import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { defaultLocale, isLocale, localizedRecord } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export async function GET(request: Request, context: { params: Promise<{ resource: string }> }) {
  const { resource } = await context.params;
  const requestedLocale = new URL(request.url).searchParams.get("locale");
  const locale = isLocale(requestedLocale) ? requestedLocale : defaultLocale;

  try {
    switch (resource) {
      case "projects":
        return NextResponse.json((await prisma.project.findMany({
          where: { published: true },
          orderBy: [{ featured: "desc" }, { sortOrder: "asc" }, { createdAt: "desc" }],
          include: { images: { orderBy: { sortOrder: "asc" } } },
        })).map((item) => localizedRecord(item, locale, ["title", "summary", "description", "problem", "solution", "category"])));
      case "services":
        return NextResponse.json((await prisma.service.findMany({
          where: { published: true },
          orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        })).map((item) => localizedRecord(item, locale, ["title", "description", "features", "price"])));
      case "skills":
        return NextResponse.json((await prisma.skillCategory.findMany({
          orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
          include: { skills: { orderBy: [{ sortOrder: "asc" }, { name: "asc" }] } },
        })).map((category) => ({
          ...localizedRecord(category, locale, ["name"]),
          skills: category.skills.map((skill) => localizedRecord(skill, locale, ["name", "description"])),
        })));
      case "testimonials":
        return NextResponse.json((await prisma.testimonial.findMany({
          where: { visible: true },
          orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
        })).map((item) => localizedRecord(item, locale, ["clientName", "company", "quote"])));
      case "social-links":
        return NextResponse.json((await prisma.socialLink.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] })).map((item) => localizedRecord(item, locale, ["label"])));
      case "settings": {
        const settings = await prisma.siteSettings.findUnique({ where: { id: "main" } });
        return NextResponse.json(settings ? localizedRecord(settings, locale, ["siteName", "logoText", "heroTitle", "heroDescription", "aboutText", "footerText", "seoTitle", "seoDescription", "address"]) : null);
      }
      default:
        return NextResponse.json({ error: "Not found." }, { status: 404 });
    }
  } catch {
    return NextResponse.json({ error: "Ma’lumotlar hozircha mavjud emas." }, { status: 503 });
  }
}