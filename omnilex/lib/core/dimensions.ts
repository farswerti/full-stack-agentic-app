import { z } from "zod";
import type { JurisdictionId, LocaleId, UniverseId } from "@/lib/core/types";

export interface UniverseDescriptor {
  id: UniverseId;
  icon: string;
  labelKey: string;
  order: number;
}

export interface LocaleDescriptor {
  id: LocaleId;
  labelKey: string;
  direction: "ltr" | "rtl";
}

export interface JurisdictionDescriptor {
  id: JurisdictionId;
  nameKey: string;
  countryCode: string;
}

const universeSchema = z.object({
  id: z.string().min(1),
  icon: z.string().min(1),
  labelKey: z.string().min(1),
  order: z.number().int(),
});

const localeSchema = z.object({
  id: z.string().min(1),
  labelKey: z.string().min(1),
  direction: z.enum(["ltr", "rtl"]),
});

const jurisdictionSchema = z.object({
  id: z.string().min(1),
  nameKey: z.string().min(1),
  countryCode: z.string().min(2),
});

export class DimensionRegistryError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DimensionRegistryError";
  }
}

function registerDescriptor<T extends { id: string }>(
  entries: Map<string, T>,
  value: unknown,
  schema: z.ZodType<T>,
  label: string,
  id: string,
): T {
  const parsed = schema.safeParse(value);
  if (!parsed.success) {
    throw new DimensionRegistryError(`${label} "${id}" is invalid: ${parsed.error.message}`);
  }
  if (entries.has(parsed.data.id as string)) {
    throw new DimensionRegistryError(`${label} "${parsed.data.id as string}" is already registered`);
  }
  entries.set(parsed.data.id as string, parsed.data);
  return parsed.data;
}

export class UniverseRegistry {
  private readonly entries = new Map<UniverseId, UniverseDescriptor>();

  register(input: unknown): UniverseDescriptor {
    const id = typeof input === "object" && input !== null && "id" in input ? String(input.id) : "unknown";
    return registerDescriptor(this.entries, input, universeSchema, "Universe", id);
  }

  get(id: UniverseId): UniverseDescriptor | undefined {
    return this.entries.get(id);
  }

  has(id: UniverseId): boolean {
    return this.entries.has(id);
  }

  list(): UniverseDescriptor[] {
    return Array.from(this.entries.values()).sort((left, right) => left.order - right.order);
  }
}

export class LocaleRegistry {
  private readonly entries = new Map<LocaleId, LocaleDescriptor>();

  register(input: unknown): LocaleDescriptor {
    const id = typeof input === "object" && input !== null && "id" in input ? String(input.id) : "unknown";
    return registerDescriptor(this.entries, input, localeSchema, "Locale", id);
  }

  get(id: LocaleId): LocaleDescriptor | undefined {
    return this.entries.get(id);
  }

  has(id: LocaleId): boolean {
    return this.entries.has(id);
  }

  list(): LocaleDescriptor[] {
    return Array.from(this.entries.values());
  }
}

export class JurisdictionRegistry {
  private readonly entries = new Map<JurisdictionId, JurisdictionDescriptor>();

  register(input: unknown): JurisdictionDescriptor {
    const id = typeof input === "object" && input !== null && "id" in input ? String(input.id) : "unknown";
    return registerDescriptor(this.entries, input, jurisdictionSchema, "Jurisdiction", id);
  }

  get(id: JurisdictionId): JurisdictionDescriptor | undefined {
    return this.entries.get(id);
  }

  has(id: JurisdictionId): boolean {
    return this.entries.has(id);
  }

  list(): JurisdictionDescriptor[] {
    return Array.from(this.entries.values());
  }
}

export interface DimensionRegistries {
  universes: UniverseRegistry;
  locales: LocaleRegistry;
  jurisdictions: JurisdictionRegistry;
}

export function createDimensionRegistries(): DimensionRegistries {
  const universes = new UniverseRegistry();
  [
    ["learn", "📚", "universe.learn"],
    ["cases", "⚖️", "universe.cases"],
    ["lexa", "🧠", "universe.lexa"],
    ["research", "🔎", "universe.research"],
    ["resources", "📖", "universe.resources"],
    ["courtroom", "🏛️", "universe.courtroom"],
    ["exams", "📝", "universe.exams"],
    ["knowledge", "🗺️", "universe.knowledge"],
    ["community", "👥", "universe.community"],
    ["career", "🎯", "universe.career"],
    ["global-law", "🌍", "universe.global-law"],
    ["future-lab", "🔮", "universe.future-lab"],
  ].forEach(([id, icon, labelKey], order) =>
    universes.register({ id, icon, labelKey, order }),
  );

  const locales = new LocaleRegistry();
  locales.register({ id: "en", labelKey: "locale.en", direction: "ltr" });
  locales.register({ id: "fr", labelKey: "locale.fr", direction: "ltr" });
  locales.register({ id: "ar", labelKey: "locale.ar", direction: "rtl" });

  const jurisdictions = new JurisdictionRegistry();
  jurisdictions.register({ id: "morocco", nameKey: "jurisdiction.morocco", countryCode: "MA" });
  jurisdictions.register({ id: "france", nameKey: "jurisdiction.france", countryCode: "FR" });
  jurisdictions.register({ id: "usa", nameKey: "jurisdiction.usa", countryCode: "US" });

  return { universes, locales, jurisdictions };
}
