"use client";

import Link from "next/link";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import type { JurisdictionDescriptor, LocaleDescriptor } from "@/lib/core/dimensions";
import type { OmnilexModule, LocaleId, JurisdictionId } from "@/lib/core/types";
import { usePlatformContext } from "@/lib/i18n/context";
import { translate } from "@/lib/i18n/messages";

interface PlatformShellProps {
  locale: LocaleId;
  jurisdiction: JurisdictionId;
  universes: OmnilexModule[];
  locales: LocaleDescriptor[];
  jurisdictions: JurisdictionDescriptor[];
  children: React.ReactNode;
}

export function PlatformShell({
  locale,
  jurisdiction,
  universes,
  locales,
  jurisdictions,
  children,
}: PlatformShellProps) {
  const { setLocale, setJurisdiction } = usePlatformContext();
  const t = (key: string) => translate(locale, key);
  const eyebrowClass =
    locale === "ar"
      ? "text-sm font-semibold text-[var(--muted)]"
      : "text-sm font-semibold uppercase tracking-[0.18em] text-[var(--muted)]";
  const brandClass =
    locale === "ar"
      ? "block text-lg font-bold text-[var(--primary)]"
      : "block text-lg font-bold tracking-[0.22em] text-[var(--primary)]";

  return (
    <div className="min-h-screen">
      <header className="border-b border-[var(--border)] bg-white/90">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-5 px-6 py-5">
          <Link href="/" className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-[var(--primary)] text-xl text-white">
              ⚖
            </span>
            <span>
              <span className={brandClass}>{t("appName")}</span>
              <span className="block text-xs text-[var(--muted)]">{t("tagline")}</span>
            </span>
          </Link>
          <LocaleSwitcher
            locale={locale}
            jurisdiction={jurisdiction}
            locales={locales}
            jurisdictions={jurisdictions}
            labels={{ language: t("language"), jurisdiction: t("jurisdiction") }}
            onLocaleChange={setLocale}
            onJurisdictionChange={setJurisdiction}
          />
        </div>
      </header>
      <div className="mx-auto grid max-w-7xl gap-8 px-6 py-8 lg:grid-cols-[250px_1fr]">
        <aside className="h-fit rounded-2xl border border-[var(--border)] bg-white p-4 lg:sticky lg:top-6">
          <p className={`mb-3 px-3 text-xs ${eyebrowClass}`}>
            {t("appName")}
          </p>
          <nav aria-label={t("appName")} className="grid gap-1">
            {universes.map((universe) => (
              <Link
                href={`/${universe.universe}`}
                key={universe.id}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition hover:bg-[var(--primary-soft)] hover:text-[var(--primary)]"
              >
                <span aria-hidden>{universe.nav?.icon}</span>
                <span>{t(universe.nav?.labelKey ?? universe.id)}</span>
              </Link>
            ))}
          </nav>
          <div className="mt-6 rounded-xl bg-[var(--primary-soft)] p-3 text-xs text-[var(--muted)]">
            <p className="font-semibold text-[var(--primary)]">{t("currentContext")}</p>
            <p className="mt-1">
              {t(jurisdictions.find((item) => item.id === jurisdiction)?.nameKey ?? jurisdiction)}
            </p>
          </div>
        </aside>
        <main>{children}</main>
      </div>
    </div>
  );
}
