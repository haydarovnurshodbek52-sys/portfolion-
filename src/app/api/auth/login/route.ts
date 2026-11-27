import { compare } from "bcryptjs";
import { NextResponse } from "next/server";
import { createSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getClientIp, hashValue } from "@/lib/rate-limit";
import { loginSchema } from "@/lib/schemas";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Email yoki parol noto‘g‘ri." }, { status: 400 });

  try {
    const email = parsed.data.email.toLowerCase();
    const identifierHash = hashValue(email);
    const ipHash = hashValue(getClientIp(request));
    const since = new Date(Date.now() - 15 * 60 * 1000);
    const [emailAttempts, ipAttempts] = await Promise.all([
      prisma.adminLoginAttempt.count({ where: { identifierHash, createdAt: { gte: since } } }),
      prisma.adminLoginAttempt.count({ where: { ipHash, createdAt: { gte: since } } }),
    ]);

    if (emailAttempts >= 8 || ipAttempts >= 30) {
      return NextResponse.json({ error: "Kirish urinishlari vaqtincha cheklangan." }, { status: 429 });
    }

    const admin = await prisma.adminUser.findUnique({ where: { email } });
    const validPassword = admin?.isActive && admin.role === "ADMIN" ? await compare(parsed.data.password, admin.passwordHash) : false;
    if (!admin || admin.role !== "ADMIN" || !validPassword) {
      await prisma.adminLoginAttempt.create({ data: { identifierHash, ipHash } });
      return NextResponse.json({ error: "Email yoki parol noto‘g‘ri." }, { status: 401 });
    }

    await prisma.adminLoginAttempt.deleteMany({ where: { identifierHash } });
    await createSession(admin.email, admin.role);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Kirish xizmati vaqtincha mavjud emas." }, { status: 503 });
  }
}