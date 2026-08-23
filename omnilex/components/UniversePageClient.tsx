"use client";

import Link from "next/link";
import { PlatformShell } from "@/components/PlatformShell";
import { platform } from "@/lib/core/seed";
import { usePlatformContext } from "@/lib/i18n/context";
import { translate } from "@/lib/i18n/messages";
import type { OmnilexModule } from "@/lib/core/types";

export function UniversePageClient({ universe }: { universe: OmnilexModule }) {
  const { locale, jurisdiction } = usePlatformContext();
  const universes = platform.modules.listUniverses({ locale, jurisdiction });
  const modules = platform.modules.listSubModules(universe.universe, { locale, jurisdiction });
  const t = (key: string) => translate(locale, key);

  return (
    <PlatformShell
      locale={locale}
      jurisdiction={jurisdiction}
      universes={universes}
      locales={platform.dimensions.locales.list()}
      jurisdictions={platform.dimensions.jurisdictions.list()}
    >
      <div className="mb-6">
        <Link href="/" className="text-sm font-medium text-[var(--primary)] hover:underline">
          ← {t("backHome")}
        </Link>
      </div>
      <section className="rounded-3xl border border-[var(--border)] bg-white p-7 shadow-sm sm:p-10">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div className="flex items-start gap-4">
            <span className="grid size-16 place-items-center rounded-2xl bg-[var(--primary-soft)] text-4xl">
              {universe.nav?.icon}
            </span>
            <div>
              <p
                className={
                  locale === "ar"
                    ? "text-sm font-semibold text-[var(--muted)]"
                    : "text-sm font-semibold uppercase tracking-[0.18em] text-[var(--muted)]"
                }
              >
                {universe.version}
              </p>
              <h1 className="mt-1 text-4xl font-bold">{t(universe.nav?.labelKey ?? universe.id)}</h1>
            </div>
          </div>
          <div className="rounded-xl bg-[#f7f8fb] px-4 py-3 text-sm text-[var(--muted)]">
            {t("currentContext")}:{" "}
            {t(platform.dimensions.jurisdictions.get(jurisdiction)?.nameKey ?? jurisdiction)}
          </div>
        </div>
        <div className="mt-10">
          <h2 className="text-xl font-bold">{t("modules")}</h2>
          {modules.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-dashed border-[var(--border)] p-8 text-center text-[var(--muted)]">
              {t("noModules")}
            </div>
          ) : (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {modules.map((module) => (
                <article key={module.id} className="rounded-2xl bg-[var(--primary-soft)] p-5">
                  <div className="text-2xl">{module.nav?.icon}</div>
                  <h3 className="mt-3 font-bold">{t(module.nav?.labelKey ?? module.id)}</h3>
                  <p className="mt-1 text-sm text-[var(--muted)]">
                    {module.routes.map((route) => route.segment).join(" · ")}
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </PlatformShell>
  );
}
