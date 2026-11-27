import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import "./globals.css";
import { prisma } from "@/lib/prisma";
import { defaultLocale, getLocalizedText, isLocale } from "@/lib/i18n";
import { LocaleProvider } from "@/components/LocaleProvider";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const siteName = "Nurshodbek Haydarov";
  const requestedLocale = (await headers()).get("x-portfolio-locale");
  const locale = isLocale(requestedLocale) ? requestedLocale : defaultLocale;
  let settings = null;
  if (process.env.DATABASE_URL) {
    try { settings = await prisma.siteSettings.findUnique({ where: { id: "main" } }); } catch { settings = null; }
  }
  const title = settings ? getLocalizedText(settings.seoTitle, settings.translations, "seoTitle", locale) : "";
  const description = settings ? getLocalizedText(settings.seoDescription, settings.translations, "seoDescription", locale) : "";
  const localizedTitle = title || `${siteName} | Web Developer`;
  const localizedDescription = description || "Modern websites, Telegram bots, and digital products.";
  const pathPrefix = locale === "uz" ? "" : `/${locale}`;

  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
    title: { default: localizedTitle, template: `%s | ${settings?.siteName || siteName}` },
    description: localizedDescription,
    alternates: { canonical: `${pathPrefix}/` || "/" },
    openGraph: { title: localizedTitle, description: localizedDescription, type: "website", locale: locale === "uz" ? "uz_UZ" : locale === "ru" ? "ru_RU" : "en_US" },
    robots: { index: true, follow: true },
  };
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const requestLocale = (await headers()).get("x-portfolio-locale");
  const savedLocale = (await cookies()).get("portfolio_locale")?.value;
  const locale = isLocale(requestLocale) ? requestLocale : isLocale(savedLocale) ? savedLocale : defaultLocale;
  return (
    <html lang={locale} data-theme="light">
      <body><LocaleProvider locale={locale}>{children}</LocaleProvider></body>
    </html>
  );
}
