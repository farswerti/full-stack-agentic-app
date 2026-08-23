"use client";

import Link from "next/link";
import { PlatformShell } from "@/components/PlatformShell";
import { usePlatformContext } from "@/lib/i18n/context";
import { platform } from "@/lib/core/seed";
import { translate } from "@/lib/i18n/messages";

export default function HomePage() {
  const { locale, jurisdiction } = usePlatformContext();
  const universes = platform.modules.listUniverses({ locale, jurisdiction });
  const t = (key: string) => translate(locale, key);

  return (
    <PlatformShell
      locale={locale}
      jurisdiction={jurisdiction}
      universes={universes}
      locales={platform.dimensions.locales.list()}
      jurisdictions={platform.dimensions.jurisdictions.list()}
    >
      <section className="overflow-hidden rounded-3xl bg-[var(--primary)] px-7 py-12 text-white shadow-xl sm:px-12">
        <div className="max-w-3xl">
          <p
            className={
              locale === "ar"
                ? "mb-4 text-sm font-semibold text-[#c9dafd]"
                : "mb-4 text-sm font-semibold uppercase tracking-[0.22em] text-[#c9dafd]"
            }
          >
            {t("registryCount")}
          </p>
          <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">{t("tagline")}</h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-[#e6edff]">{t("intro")}</p>
        </div>
      </section>

      <section className="mt-8">
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <p
              className={
                locale === "ar"
                  ? "text-sm font-semibold text-[var(--muted)]"
                  : "text-sm font-semibold uppercase tracking-[0.18em] text-[var(--muted)]"
              }
            >
              {t("appName")}
            </p>
            <h2 className="mt-1 text-2xl font-bold">{t("chooseContext")}</h2>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {universes.map((universe) => (
            <Link
              href={`/${universe.universe}`}
              key={universe.id}
              className="group rounded-2xl border border-[var(--border)] bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-[var(--primary)] hover:shadow-lg"
            >
              <div className="flex items-start justify-between gap-4">
                <span className="grid size-12 place-items-center rounded-2xl bg-[var(--primary-soft)] text-2xl">
                  {universe.nav?.icon}
                </span>
                <span className="text-xs font-medium text-[var(--muted)]">
                  {t("openUniverse")} →
                </span>
              </div>
              <h3 className="mt-5 text-lg font-bold group-hover:text-[var(--primary)]">
                {t(universe.nav?.labelKey ?? universe.id)}
              </h3>
              <p className="mt-2 text-sm text-[var(--muted)]">
                {platform.modules.listSubModules(universe.universe, { locale, jurisdiction }).length}{" "}
                {t("modules").toLocaleLowerCase(locale)}
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-8 rounded-2xl border border-[#ead7a9] bg-[#fffaf0] p-6">
        <p
          className={
            locale === "ar"
              ? "text-sm font-semibold text-[#9b7425]"
              : "text-sm font-semibold uppercase tracking-[0.18em] text-[#9b7425]"
          }
        >
          {t("extensionProof")}
        </p>
        <p className="mt-2 max-w-3xl leading-7 text-[#6f5a31]">{t("extensionDescription")}</p>
      </section>
    </PlatformShell>
  );
}
