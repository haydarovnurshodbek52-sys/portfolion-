import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  categorySchema,
  projectSchema,
  serviceSchema,
  settingsSchema,
  skillSchema,
  socialLinkSchema,
  testimonialSchema,
} from "@/lib/schemas";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ resource: string }> };

async function readBody(request: Request) {
  try {
    return await request.json() as unknown;
  } catch {
    return null;
  }
}

function invalid() {
  return NextResponse.json({ error: "Ma’lumotlarni tekshiring." }, { status: 400 });
}

function unavailable() {
  return NextResponse.json({ error: "Amalni bajarib bo‘lmadi." }, { status: 400 });
}

function isSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}

export async function GET(_request: Request, context: RouteContext) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const { resource } = await context.params;

  try {
    switch (resource) {
      case "projects":
        return NextResponse.json(await prisma.project.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }], include: { images: { orderBy: { sortOrder: "asc" } } } }));
      case "services":
        return NextResponse.json(await prisma.service.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }] }));
      case "categories":
        return NextResponse.json(await prisma.skillCategory.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }], include: { skills: true } }));
      case "skills":
        return NextResponse.json(await prisma.skill.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }], include: { category: true } }));
      case "testimonials":
        return NextResponse.json(await prisma.testimonial.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }] }));
      case "messages":
        return NextResponse.json(await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" }, take: 200 }));
      case "settings":
        return NextResponse.json(await prisma.siteSettings.findUnique({ where: { id: "main" } }));
      case "social-links":
        return NextResponse.json(await prisma.socialLink.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] }));
      default:
        return NextResponse.json({ error: "Not found." }, { status: 404 });
    }
  } catch {
    return NextResponse.json({ error: "Ma’lumotlarni yuklab bo‘lmadi." }, { status: 503 });
  }
}

export async function POST(request: Request, context: RouteContext) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  if (!isSameOrigin(request)) return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  const { resource } = await context.params;
  const body = await readBody(request);
  if (body === null) return invalid();

  try {
    switch (resource) {
      case "projects": {
        const parsed = projectSchema.safeParse(body);
        if (!parsed.success) return invalid();
        const { galleryUrls, ...project } = parsed.data;
        return NextResponse.json(await prisma.project.create({
          data: { ...project, images: { create: galleryUrls.map((url, sortOrder) => ({ url, alt: project.title, sortOrder })) } },
          include: { images: true },
        }), { status: 201 });
      }
      case "services": {
        const parsed = serviceSchema.safeParse(body);
        if (!parsed.success) return invalid();
        return NextResponse.json(await prisma.service.create({ data: parsed.data }), { status: 201 });
      }
      case "categories": {
        const parsed = categorySchema.safeParse(body);
        if (!parsed.success) return invalid();
        return NextResponse.json(await prisma.skillCategory.create({ data: parsed.data }), { status: 201 });
      }
      case "skills": {
        const parsed = skillSchema.safeParse(body);
        if (!parsed.success) return invalid();
        return NextResponse.json(await prisma.skill.create({ data: parsed.data }), { status: 201 });
      }
      case "testimonials": {
        const parsed = testimonialSchema.safeParse(body);
        if (!parsed.success) return invalid();
        return NextResponse.json(await prisma.testimonial.create({ data: parsed.data }), { status: 201 });
      }
      case "social-links": {
        const parsed = socialLinkSchema.safeParse(body);
        if (!parsed.success) return invalid();
        return NextResponse.json(await prisma.socialLink.create({ data: parsed.data }), { status: 201 });
      }
      default:
        return NextResponse.json({ error: "Not found." }, { status: 404 });
    }
  } catch {
    return unavailable();
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  if (!isSameOrigin(request)) return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  const { resource } = await context.params;
  const body = await readBody(request);
  if (!body || typeof body !== "object") return invalid();
  const data = body as Record<string, unknown>;

  try {
    if (resource === "settings") {
      const parsed = settingsSchema.safeParse(data);
      if (!parsed.success) return invalid();
      return NextResponse.json(await prisma.siteSettings.upsert({
        where: { id: "main" },
        create: { id: "main", ...parsed.data },
        update: parsed.data,
      }));
    }

    if (resource === "messages") {
      if (typeof data.id !== "string" || typeof data.isRead !== "boolean") return invalid();
      return NextResponse.json(await prisma.contactMessage.update({ where: { id: data.id }, data: { isRead: data.isRead } }));
    }

    if (typeof data.id !== "string" || !data.id) return invalid();
    const id = data.id;
    delete data.id;

    switch (resource) {
      case "projects": {
        const parsed = projectSchema.safeParse(data);
        if (!parsed.success) return invalid();
        const { galleryUrls, ...project } = parsed.data;
        return NextResponse.json(await prisma.project.update({
          where: { id },
          data: { ...project, images: { deleteMany: {}, create: galleryUrls.map((url, sortOrder) => ({ url, alt: project.title, sortOrder })) } },
          include: { images: true },
        }));
      }
      case "services": {
        const parsed = serviceSchema.safeParse(data);
        if (!parsed.success) return invalid();
        return NextResponse.json(await prisma.service.update({ where: { id }, data: parsed.data }));
      }
      case "categories": {
        const parsed = categorySchema.safeParse(data);
        if (!parsed.success) return invalid();
        return NextResponse.json(await prisma.skillCategory.update({ where: { id }, data: parsed.data }));
      }
      case "skills": {
        const parsed = skillSchema.safeParse(data);
        if (!parsed.success) return invalid();
        return NextResponse.json(await prisma.skill.update({ where: { id }, data: parsed.data }));
      }
      case "testimonials": {
        const parsed = testimonialSchema.safeParse(data);
        if (!parsed.success) return invalid();
        return NextResponse.json(await prisma.testimonial.update({ where: { id }, data: parsed.data }));
      }
      case "social-links": {
        const parsed = socialLinkSchema.safeParse(data);
        if (!parsed.success) return invalid();
        return NextResponse.json(await prisma.socialLink.update({ where: { id }, data: parsed.data }));
      }
      default:
        return NextResponse.json({ error: "Not found." }, { status: 404 });
    }
  } catch {
    return unavailable();
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  if (!isSameOrigin(request)) return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  const { resource } = await context.params;
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return invalid();

  try {
    switch (resource) {
      case "projects": await prisma.project.delete({ where: { id } }); break;
      case "services": await prisma.service.delete({ where: { id } }); break;
      case "categories": await prisma.skillCategory.delete({ where: { id } }); break;
      case "skills": await prisma.skill.delete({ where: { id } }); break;
      case "testimonials": await prisma.testimonial.delete({ where: { id } }); break;
      case "social-links": await prisma.socialLink.delete({ where: { id } }); break;
      case "messages": await prisma.contactMessage.delete({ where: { id } }); break;
      default: return NextResponse.json({ error: "Not found." }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch {
    return unavailable();
  }
}