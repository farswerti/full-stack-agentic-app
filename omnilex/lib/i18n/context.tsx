"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { platform } from "@/lib/core/seed";
import { JURISDICTION_COOKIE, LOCALE_COOKIE } from "@/lib/i18n/constants";
import type { JurisdictionId, LocaleId } from "@/lib/core/types";

export { JURISDICTION_COOKIE, LOCALE_COOKIE };

interface PlatformContextValue {
  locale: LocaleId;
  jurisdiction: JurisdictionId;
  setLocale: (locale: LocaleId) => void;
  setJurisdiction: (jurisdiction: JurisdictionId) => void;
}

const PlatformContext = createContext<PlatformContextValue | null>(null);

function readStoredValue(key: string): string | null {
  const storedValue = window.localStorage.getItem(key);
  if (storedValue) return storedValue;
  const cookie = document.cookie
    .split("; ")
    .find((entry) => entry.startsWith(`${key}=`));
  return cookie ? decodeURIComponent(cookie.slice(key.length + 1)) : null;
}

function persistValue(key: string, value: string): void {
  window.localStorage.setItem(key, value);
  document.cookie = `${key}=${encodeURIComponent(value)}; path=/; max-age=31536000; samesite=lax`;
}

export function PlatformContextProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<LocaleId>("en");
  const [jurisdiction, setJurisdictionState] = useState<JurisdictionId>("morocco");

  useEffect(() => {
    const storedLocale = readStoredValue(LOCALE_COOKIE);
    const storedJurisdiction = readStoredValue(JURISDICTION_COOKIE);
    if (storedLocale && platform.dimensions.locales.has(storedLocale)) {
      setLocaleState(storedLocale);
    }
    if (storedJurisdiction && platform.dimensions.jurisdictions.has(storedJurisdiction)) {
      setJurisdictionState(storedJurisdiction);
    }
  }, []);

  useEffect(() => {
    const descriptor = platform.dimensions.locales.get(locale);
    document.documentElement.lang = locale;
    document.documentElement.dir = descriptor?.direction ?? "ltr";
  }, [locale]);

  const value = useMemo<PlatformContextValue>(
    () => ({
      locale,
      jurisdiction,
      setLocale: (nextLocale) => {
        if (!platform.dimensions.locales.has(nextLocale)) return;
        setLocaleState(nextLocale);
        persistValue(LOCALE_COOKIE, nextLocale);
      },
      setJurisdiction: (nextJurisdiction) => {
        if (!platform.dimensions.jurisdictions.has(nextJurisdiction)) return;
        setJurisdictionState(nextJurisdiction);
        persistValue(JURISDICTION_COOKIE, nextJurisdiction);
      },
    }),
    [locale, jurisdiction],
  );

  return <PlatformContext.Provider value={value}>{children}</PlatformContext.Provider>;
}

export function usePlatformContext(): PlatformContextValue {
  const context = useContext(PlatformContext);
  if (!context) {
    throw new Error("usePlatformContext must be used within PlatformContextProvider");
  }
  return context;
}
