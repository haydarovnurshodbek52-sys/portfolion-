import { createHash } from "node:crypto";

export function hashValue(value: string) {
  const salt = process.env.RATE_LIMIT_SALT;
  if (!salt || salt.length < 16) throw new Error("RATE_LIMIT_SALT must be at least 16 characters");
  return createHash("sha256").update(`${salt}:${value}`).digest("hex");
}

export function getClientIp(request: Request) {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
    || request.headers.get("x-real-ip")
    || "unknown";
}