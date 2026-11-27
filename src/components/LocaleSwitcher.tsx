"use client";

import { locales, type Locale } from "@/lib/i18n";
import { useLocale } from "@/components/LocaleProvider";
import { useRouter } from "next/navigation";
import { t } from "@/lib/i18n";

const localeNames: Record<Locale, string> = { uz: "UZ", ru: "RU", en: "EN" };

export default function LocaleSwitcher() {
  const { locale, setLocale } = useLocale();
  const router = useRouter();

  function changeLocale(next: Locale) {
    setLocale(next);
    const segments = window.location.pathname.split("/").filter(Boolean);
    if (locales.some((value) => value === segments[0])) segments.shift();
    router.push(`/${next}${segments.length ? `/${segments.join("/")}` : ""}${window.location.search}${window.location.hash}`);
  }

  return (
    <div className="locale-switcher" role="group" aria-label={t(locale, "languageSelection")}>
      {locales.map((item) => <button className={locale === item ? "active" : ""} type="button" key={item} aria-pressed={locale === item} onClick={() => changeLocale(item)}>{localeNames[item]}</button>)}
    </div>
  );
}