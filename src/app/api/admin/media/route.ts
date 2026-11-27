import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const maxBytes = 5 * 1024 * 1024;
const imageTypes = new Map([["image/jpeg", "jpg"], ["image/png", "png"], ["image/webp", "webp"]]);

function isSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try { return new URL(origin).origin === new URL(request.url).origin; } catch { return false; }
}

function isImageBuffer(type: string, bytes: Buffer) {
  if (type === "image/jpeg") return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (type === "image/png") return bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  if (type === "image/webp") return bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP";
  return false;
}

function storageConfig() {
  const url = process.env.SUPABASE_URL?.replace(/\/$/, "");
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const bucket = process.env.SUPABASE_STORAGE_BUCKET;
  return url && key && bucket ? { url, key, bucket } : null;
}

export async function GET() {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  try {
    return NextResponse.json(await prisma.mediaFile.findMany({ orderBy: { createdAt: "desc" }, take: 200 }));
  } catch {
    return NextResponse.json({ error: "Media kutubxonasini yuklab bo‘lmadi." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  if (!isSameOrigin(request)) return NextResponse.json({ error: "Invalid origin." }, { status: 403 });

  let form: FormData;
  try { form = await request.formData(); } catch { return NextResponse.json({ error: "Faylni o‘qib bo‘lmadi." }, { status: 400 }); }
  const file = form.get("file");
  const alt = String(form.get("alt") || "").trim().slice(0, 300);
  if (!(file instanceof File)) return NextResponse.json({ error: "Rasm faylini tanlang." }, { status: 400 });
  if (file.size <= 0 || file.size > maxBytes) return NextResponse.json({ error: "Rasm hajmi 5 MB dan oshmasligi kerak." }, { status: 400 });
  if (!imageTypes.has(file.type)) return NextResponse.json({ error: "Faqat JPG, PNG yoki WebP rasmlar qabul qilinadi." }, { status: 400 });

  const bytes = Buffer.from(await file.arrayBuffer());
  if (!isImageBuffer(file.type, bytes)) return NextResponse.json({ error: "Fayl mazmuni rasm formatiga mos emas." }, { status: 400 });
  const extension = imageTypes.get(file.type)!;
  const filename = `${randomUUID()}.${extension}`;
  const config = storageConfig();
  let url: string;

  try {
    if (config) {
      const objectPath = `portfolio/${filename}`;
      const response = await fetch(`${config.url}/storage/v1/object/${config.bucket}/${objectPath}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${config.key}`, apikey: config.key, "Content-Type": file.type, "x-upsert": "false" },
        body: bytes,
      });
      if (!response.ok) return NextResponse.json({ error: "Cloud storage faylni qabul qilmadi." }, { status: 502 });
      url = `${config.url}/storage/v1/object/public/${config.bucket}/${objectPath}`;
    } else {
      if (process.env.NODE_ENV === "production") return NextResponse.json({ error: "Production uchun Supabase Storage sozlanmagan." }, { status: 503 });
      const uploadDirectory = path.join(process.cwd(), "public", "uploads");
      await mkdir(uploadDirectory, { recursive: true });
      await writeFile(path.join(uploadDirectory, filename), bytes, { flag: "wx" });
      url = `/uploads/${filename}`;
    }

    const media = await prisma.mediaFile.create({ data: { url, filename, mimeType: file.type, size: file.size, alt } });
    return NextResponse.json(media, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Rasmni saqlashda xatolik yuz berdi." }, { status: 503 });
  }
}

export async function DELETE(request: Request) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  if (!isSameOrigin(request)) return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Media ID kerak." }, { status: 400 });

  try {
    const media = await prisma.mediaFile.findUnique({ where: { id } });
    if (!media) return NextResponse.json({ error: "Media topilmadi." }, { status: 404 });
    const config = storageConfig();

    if (config) {
      const marker = `/storage/v1/object/public/${config.bucket}/`;
      const objectPath = media.url.includes(marker) ? media.url.split(marker)[1] : null;
      if (objectPath) {
        const response = await fetch(`${config.url}/storage/v1/object/${config.bucket}/${objectPath}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${config.key}`, apikey: config.key },
        });
        if (!response.ok) return NextResponse.json({ error: "Cloud storage faylni o‘chira olmadi." }, { status: 502 });
      }
    } else if (media.url.startsWith("/uploads/")) {
      const uploadRoot = path.resolve(process.cwd(), "public", "uploads");
      const filePath = path.resolve(process.cwd(), "public", media.url.slice(1));
      if (filePath.startsWith(`${uploadRoot}${path.sep}`)) await unlink(filePath).catch(() => undefined);
    }

    await prisma.mediaFile.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Media o‘chirilmadi." }, { status: 503 });
  }
}

export async function PATCH(request: Request) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  if (!isSameOrigin(request)) return NextResponse.json({ error: "Invalid origin." }, { status: 403 });

  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Ma’lumotlarni tekshiring." }, { status: 400 }); }
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Ma’lumotlarni tekshiring." }, { status: 400 });
  const data = body as Record<string, unknown>;
  if (typeof data.id !== "string" || typeof data.alt !== "string" || data.alt.length > 300) {
    return NextResponse.json({ error: "Alt matn noto‘g‘ri." }, { status: 400 });
  }

  try {
    return NextResponse.json(await prisma.mediaFile.update({ where: { id: data.id }, data: { alt: data.alt.trim() } }));
  } catch {
    return NextResponse.json({ error: "Alt matnni saqlab bo‘lmadi." }, { status: 400 });
  }
}