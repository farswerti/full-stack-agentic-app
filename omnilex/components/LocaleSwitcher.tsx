"use client";

import { useState } from "react";
import type { JurisdictionDescriptor, LocaleDescriptor } from "@/lib/core/dimensions";
import { translate } from "@/lib/i18n/messages";
import type { JurisdictionId, LocaleId } from "@/lib/core/types";

interface LocaleSwitcherProps {
  locale: LocaleId;
  jurisdiction: JurisdictionId;
  locales: LocaleDescriptor[];
  jurisdictions: JurisdictionDescriptor[];
  labels: { language: string; jurisdiction: string };
  onLocaleChange: (locale: LocaleId) => void;
  onJurisdictionChange: (jurisdiction: JurisdictionId) => void;
}

export function LocaleSwitcher({
  locale,
  jurisdiction,
  locales,
  jurisdictions,
  labels,
  onLocaleChange,
  onJurisdictionChange,
}: LocaleSwitcherProps) {
  const [pending, setPending] = useState(false);

  function changeContext(change: () => void) {
    setPending(true);
    change();
    window.setTimeout(() => setPending(false), 0);
  }

  return (
    <div className="flex flex-wrap items-center gap-3 text-sm">
      <label className="flex items-center gap-2">
        <span className="sr-only">{labels.language}</span>
        <select
          aria-label={labels.language}
          value={locale}
          disabled={pending}
          onChange={(event) => changeContext(() => onLocaleChange(event.target.value))}
          className="rounded-lg border border-[var(--border)] bg-white px-3 py-2"
        >
          {locales.map((item) => (
            <option key={item.id} value={item.id}>
              {translate(locale as "en" | "fr" | "ar", item.labelKey)}
            </option>
          ))}
        </select>
      </label>
      <label className="flex items-center gap-2">
        <span className="sr-only">{labels.jurisdiction}</span>
        <select
          aria-label={labels.jurisdiction}
          value={jurisdiction}
          disabled={pending}
          onChange={(event) => changeContext(() => onJurisdictionChange(event.target.value))}
          className="rounded-lg border border-[var(--border)] bg-white px-3 py-2"
        >
          {jurisdictions.map((item) => (
            <option key={item.id} value={item.id}>
              {translate(locale as "en" | "fr" | "ar", item.nameKey)}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
