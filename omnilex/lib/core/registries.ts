import { z } from "zod";
import { createDimensionRegistries, type DimensionRegistries } from "@/lib/core/dimensions";
import { isDomainEventName } from "@/lib/core/events";
import {
  agentDescriptorSchema,
  type AgentDescriptor,
  type JurisdictionId,
  type LocaleId,
  type OmnilexModule,
  omnilexModuleSchema,
  type ProviderCapability,
} from "@/lib/core/types";

export interface RegistryContext {
  jurisdiction: JurisdictionId;
  locale: LocaleId;
}

export class RegistryError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "RegistryError";
  }
}

function parseOrThrow<T>(schema: z.ZodType<T>, value: unknown, label: string): T {
  const parsed = schema.safeParse(value);
  if (!parsed.success) {
    throw new RegistryError(`${label} is invalid: ${parsed.error.message}`);
  }
  return parsed.data;
}

function supportsContext(
  descriptor: Pick<OmnilexModule, "jurisdictions" | "languages">,
  context?: RegistryContext,
): boolean {
  if (!context) return true;
  const jurisdictionSupported =
    descriptor.jurisdictions === "*" || descriptor.jurisdictions.includes(context.jurisdiction);
  const languageSupported =
    descriptor.languages === "*" || descriptor.languages.includes(context.locale);
  return jurisdictionSupported && languageSupported;
}

export class ModuleRegistry {
  private readonly modules = new Map<string, OmnilexModule>();
  private readonly dimensions: DimensionRegistries;

  constructor(dimensions: DimensionRegistries = createDimensionRegistries()) {
    this.dimensions = dimensions;
  }

  register(input: unknown): OmnilexModule {
    const descriptor = parseOrThrow(omnilexModuleSchema, input, "Module descriptor");
    if (this.modules.has(descriptor.id)) {
      throw new RegistryError(`Module "${descriptor.id}" is already registered`);
    }

    if (!this.dimensions.universes.has(descriptor.universe)) {
      throw new RegistryError(
        `Module "${descriptor.id}" references unknown universe "${descriptor.universe}"`,
      );
    }
    if (descriptor.jurisdictions !== "*") {
      const unknownJurisdiction = descriptor.jurisdictions.find(
        (jurisdiction) => !this.dimensions.jurisdictions.has(jurisdiction),
      );
      if (unknownJurisdiction) {
        throw new RegistryError(
          `Module "${descriptor.id}" references unknown jurisdiction "${unknownJurisdiction}"`,
        );
      }
    }
    if (descriptor.languages !== "*") {
      const unknownLocale = descriptor.languages.find(
        (locale) => !this.dimensions.locales.has(locale),
      );
      if (unknownLocale) {
        throw new RegistryError(`Module "${descriptor.id}" references unknown locale "${unknownLocale}"`);
      }
    }
    const unknownEvent = descriptor.events.find((event) => !isDomainEventName(event));
    if (unknownEvent) {
      throw new RegistryError(`Module "${descriptor.id}" references unknown event "${unknownEvent}"`);
    }

    const missingRequirements = descriptor.requires.filter(
      (requirement) =>
        !this.modules.has(requirement) &&
        !Array.from(this.modules.values()).some((module) =>
          module.capabilities.includes(requirement),
        ),
    );
    if (missingRequirements.length > 0) {
      throw new RegistryError(
        `Module "${descriptor.id}" has unmet requirements: ${missingRequirements.join(", ")}`,
      );
    }

    this.modules.set(descriptor.id, descriptor);
    return descriptor;
  }

  get(id: string): OmnilexModule | undefined {
    return this.modules.get(id);
  }

  getByUniverse(universe: OmnilexModule["universe"], context?: RegistryContext): OmnilexModule[] {
    return this.list(context).filter((module) => module.universe === universe);
  }

  getByCapability(capability: string, context?: RegistryContext): OmnilexModule[] {
    return this.list(context).filter((module) => module.capabilities.includes(capability));
  }

  list(context?: RegistryContext): OmnilexModule[] {
    return Array.from(this.modules.values()).filter((module) => supportsContext(module, context));
  }

  listForNavigation(context?: RegistryContext): OmnilexModule[] {
    return this.list(context)
      .filter((module) => module.nav)
      .sort((left, right) => (left.nav?.order ?? 0) - (right.nav?.order ?? 0));
  }

  listUniverses(context?: RegistryContext): OmnilexModule[] {
    return this.listForNavigation(context).filter((module) => module.kind === "universe");
  }

  listSubModules(universe: OmnilexModule["universe"], context?: RegistryContext): OmnilexModule[] {
    return this.getByUniverse(universe, context)
      .filter((module) => module.kind === "module" && module.nav)
      .sort((left, right) => (left.nav?.order ?? 0) - (right.nav?.order ?? 0));
  }

  getDimensions(): DimensionRegistries {
    return this.dimensions;
  }
}

export class AgentRegistry {
  private readonly agents = new Map<string, AgentDescriptor>();

  register(input: unknown): AgentDescriptor {
    const descriptor = parseOrThrow(agentDescriptorSchema, input, "Agent descriptor");
    if (this.agents.has(descriptor.id)) {
      throw new RegistryError(`Agent "${descriptor.id}" is already registered`);
    }
    this.agents.set(descriptor.id, descriptor);
    return descriptor;
  }

  get(id: string): AgentDescriptor | undefined {
    return this.agents.get(id);
  }

  list(): AgentDescriptor[] {
    return Array.from(this.agents.values());
  }

  getByRole(role: AgentDescriptor["role"]): AgentDescriptor[] {
    return this.list().filter((agent) => agent.role === role);
  }
}

export interface AIProvider {
  readonly id: string;
  readonly model: string;
  readonly capabilities: readonly ProviderCapability[];
  complete(prompt: string): Promise<string>;
}

export class ProviderRegistry {
  private readonly providers = new Map<string, AIProvider>();

  register(provider: AIProvider): AIProvider {
    if (!provider.id || !provider.model || provider.capabilities.length === 0) {
      throw new RegistryError(`Provider "${provider.id || "unknown"}" is invalid`);
    }
    if (this.providers.has(provider.id)) {
      throw new RegistryError(`Provider "${provider.id}" is already registered`);
    }
    this.providers.set(provider.id, provider);
    return provider;
  }

  get(id: string): AIProvider | undefined {
    return this.providers.get(id);
  }

  list(): AIProvider[] {
    return Array.from(this.providers.values());
  }

  getByCapability(capability: ProviderCapability): AIProvider[] {
    return this.list().filter((provider) => provider.capabilities.includes(capability));
  }
}

export class ProviderCapabilityUnavailableError extends Error {
  readonly capability: ProviderCapability;

  constructor(capability: ProviderCapability) {
    super(`No AI provider is configured for capability "${capability}"`);
    this.name = "ProviderCapabilityUnavailableError";
    this.capability = capability;
  }
}

export class ProviderResolver {
  constructor(private readonly registry: ProviderRegistry) {}

  resolve(capability: ProviderCapability): AIProvider {
    const provider = this.registry.getByCapability(capability)[0];
    if (!provider) {
      throw new ProviderCapabilityUnavailableError(capability);
    }
    return provider;
  }
}
