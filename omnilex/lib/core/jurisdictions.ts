import { createDimensionRegistries } from "@/lib/core/dimensions";
import type { JurisdictionId, LocaleId } from "@/lib/core/types";

export const defaultDimensions = createDimensionRegistries();

export function getJurisdiction(id: JurisdictionId) {
  return defaultDimensions.jurisdictions.get(id) ?? defaultDimensions.jurisdictions.list()[0];
}

export function isLocale(value: string): value is LocaleId {
  return defaultDimensions.locales.has(value);
}

export function isJurisdiction(value: string): value is JurisdictionId {
  return defaultDimensions.jurisdictions.has(value);
}
