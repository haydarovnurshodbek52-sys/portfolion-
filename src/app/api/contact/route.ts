import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getClientIp, hashValue } from "@/lib/rate-limit";
import { contactSchema } from "@/lib/schemas";

function isAllowedOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;

  try {
    const actualOrigin = new URL(origin).origin;
    const configuredOrigin = process.env.NEXT_PUBLIC_SITE_URL;
    const expectedOrigin = configuredOrigin
      ? new URL(configuredOrigin).origin
      : `${new URL(request.url).protocol}//${request.headers.get("host")}`;
    return actualOrigin === expectedOrigin;
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  if (!isAllowedOrigin(request)) return NextResponse.json({ error: "Invalid origin." }, { status: 403 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Ma’lumotlarni tekshirib qayta yuboring." }, { status: 400 });
  }

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Ma’lumotlarni tekshirib qayta yuboring." }, { status: 400 });
  if (parsed.data.website) return NextResponse.json({ ok: true });

  try {
    const ipHash = hashValue(getClientIp(request));
    const since = new Date(Date.now() - 60 * 60 * 1000);
    const recentMessages = await prisma.contactMessage.count({ where: { ipHash, createdAt: { gte: since } } });
    if (recentMessages >= 5) {
      return NextResponse.json({ error: "Ko‘p so‘rov yuborildi. Keyinroq qayta urinib ko‘ring." }, { status: 429 });
    }

    const message = parsed.data;
    await prisma.contactMessage.create({
      data: {
        name: message.name,
        contact: message.contact,
        email: message.email ?? null,
        service: message.service ?? "",
        message: message.message,
        budget: message.budget,
        deadline: message.deadline,
        locale: message.locale,
        ipHash,
      },
    });

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Murojaatni saqlashda xatolik yuz berdi." }, { status: 503 });
  }
}