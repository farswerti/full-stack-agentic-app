import { DomainEventBus } from "@/lib/core/events";
import { createDimensionRegistries, type UniverseDescriptor } from "@/lib/core/dimensions";
import {
  AgentRegistry,
  ModuleRegistry,
  ProviderRegistry,
  ProviderResolver,
} from "@/lib/core/registries";
import { StubAIProvider } from "@/lib/core/providers";
import type { OmnilexModule } from "@/lib/core/types";

export const universeModules: OmnilexModule[] = [
  ...createDimensionRegistries().universes.list().map(universeModuleFromDescriptor),
];

function universeModuleFromDescriptor({ id, icon, labelKey, order }: UniverseDescriptor): OmnilexModule {
  return {
    id: `universe.${id}`,
    kind: "universe",
    universe: id,
    version: "1.0.0",
    routes: [{ segment: id, labelKey }],
    nav: { icon, labelKey, order },
    capabilities: [`universe.${id}`],
    requires: [],
    jurisdictions: "*",
    languages: "*",
    events: [],
  };
}

export const exampleLearnModule: OmnilexModule = {
  id: "learn.foundation",
  kind: "module",
  universe: "learn",
  version: "1.0.0",
  routes: [{ segment: "foundation", labelKey: "module.learnFoundation" }],
  nav: { icon: "✦", labelKey: "module.learnFoundation", order: 0 },
  capabilities: ["learn.foundation"],
  requires: ["universe.learn"],
  jurisdictions: ["morocco", "france", "usa"],
  languages: ["en", "fr", "ar"],
  events: ["answer.graded", "mastery.changed"],
};

export function createPlatformRegistries() {
  const dimensions = createDimensionRegistries();
  const modules = new ModuleRegistry(dimensions);
  dimensions.universes.list().map(universeModuleFromDescriptor).forEach((universe) =>
    modules.register(universe),
  );
  modules.register(exampleLearnModule);

  const agents = new AgentRegistry();
  agents.register({
    id: "professor.default",
    role: "professor",
    personality: { patience: 0.9, rigor: 0.8, warmth: 0.7 },
    requiredProviderCapabilities: ["reasoning"],
  });

  const providers = new ProviderRegistry();
  providers.register(new StubAIProvider());

  return {
    modules,
    dimensions,
    agents,
    providers,
    providerResolver: new ProviderResolver(providers),
    events: new DomainEventBus(),
  };
}

export const platform = createPlatformRegistries();
