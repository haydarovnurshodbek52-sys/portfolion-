import { headers } from "next/headers";
import AdminPanel from "./panel";
import { requireAdminPage } from "@/lib/auth";
import { defaultLocale, isLocale } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const requestedLocale = (await headers()).get("x-portfolio-locale");
  const locale = isLocale(requestedLocale) ? requestedLocale : defaultLocale;
  await requireAdminPage(`/${locale}/admin/login`);
  return <AdminPanel />;
}