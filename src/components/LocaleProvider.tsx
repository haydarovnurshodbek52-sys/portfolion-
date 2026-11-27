"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Locale } from "@/lib/i18n";

type LocaleContextValue = { locale: Locale; setLocale: (locale: Locale) => void };
const LocaleContext = createContext<LocaleContextValue>({ locale: "uz", setLocale: () => undefined });

export function LocaleProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  const [activeLocale, setActiveLocale] = useState(locale);

  useEffect(() => {
    document.documentElement.lang = activeLocale;
  }, [activeLocale]);

  return <LocaleContext.Provider value={{ locale: activeLocale, setLocale: setActiveLocale }}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  return useContext(LocaleContext);
}
