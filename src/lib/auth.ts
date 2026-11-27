import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";

const COOKIE_NAME = "portfolio_session";
const SESSION_AGE_SECONDS = 60 * 60 * 8;

function getSigningKey() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) throw new Error("SESSION_SECRET must be at least 32 characters");
  return new TextEncoder().encode(secret);
}

export async function createSession(email: string, role: string) {
  const token = await new SignJWT({ role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(email)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_AGE_SECONDS}s`)
    .sign(getSigningKey());

  (await cookies()).set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: SESSION_AGE_SECONDS,
  });
}

export async function getSession() {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, getSigningKey());
    if (payload.role !== "ADMIN" || typeof payload.sub !== "string") return null;
    return { email: payload.sub, role: "ADMIN" };
  } catch {
    return null;
  }
}

export async function requireAdmin() {
  const session = await getSession();
  if (!session) return null;
  const admin = await prisma.adminUser.findUnique({ where: { email: session.email } });
  return admin?.isActive && admin.role === "ADMIN" ? session : null;
}

export async function requireAdminPage(loginPath = "/admin/login") {
  if (!(await requireAdmin())) redirect(loginPath);
}

export async function clearSession() {
  (await cookies()).delete(COOKIE_NAME);
}