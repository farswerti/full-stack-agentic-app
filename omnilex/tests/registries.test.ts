import { describe, expect, it } from "vitest";
import { createDimensionRegistries } from "@/lib/core/dimensions";
import { AgentRegistry, ModuleRegistry, RegistryError } from "@/lib/core/registries";

function moduleDescriptor(overrides: Record<string, unknown> = {}) {
  return {
    id: "module.alpha",
    kind: "module",
    universe: "learn",
    version: "1.0.0",
    routes: [{ segment: "alpha", labelKey: "module.alpha" }],
    nav: { icon: "✦", labelKey: "module.alpha", order: 1 },
    capabilities: ["content.alpha"],
    requires: [],
    jurisdictions: "*",
    languages: "*",
    events: [],
    ...overrides,
  };
}

describe("ModuleRegistry", () => {
  it("validates and registers descriptors", () => {
    const registry = new ModuleRegistry();
    const registeredModule = registry.register(moduleDescriptor());

    expect(registeredModule.id).toBe("module.alpha");
    expect(registry.get("module.alpha")).toEqual(registeredModule);
  });

  it("rejects duplicate module ids", () => {
    const registry = new ModuleRegistry();
    registry.register(moduleDescriptor());

    expect(() => registry.register(moduleDescriptor())).toThrow(
      'Module "module.alpha" is already registered',
    );
  });

  it("fails loudly when a requirement is not registered", () => {
    const registry = new ModuleRegistry();

    expect(() =>
      registry.register(moduleDescriptor({ id: "module.beta", requires: ["missing.capability"] })),
    ).toThrow('Module "module.beta" has unmet requirements: missing.capability');
  });

  it("resolves requirements against ids and capabilities", () => {
    const registry = new ModuleRegistry();
    registry.register(moduleDescriptor());
    registry.register(
      moduleDescriptor({
        id: "module.beta",
        capabilities: ["content.beta"],
        requires: ["content.alpha"],
      }),
    );
    registry.register(
      moduleDescriptor({
        id: "module.gamma",
        capabilities: [],
        requires: ["module.beta"],
      }),
    );

    expect(registry.list()).toHaveLength(3);
  });

  it("looks up modules by capability and filters navigation by context", () => {
    const registry = new ModuleRegistry();
    registry.register(moduleDescriptor({ jurisdictions: ["morocco"], languages: ["ar"] }));
    registry.register(
      moduleDescriptor({
        id: "module.beta",
        capabilities: ["content.beta"],
        jurisdictions: ["france"],
        languages: ["fr"],
      }),
    );

    expect(registry.getByCapability("content.alpha", { jurisdiction: "morocco", locale: "ar" })).toHaveLength(
      1,
    );
    expect(registry.getByCapability("content.alpha", { jurisdiction: "usa", locale: "en" })).toHaveLength(
      0,
    );
    expect(registry.listForNavigation({ jurisdiction: "france", locale: "fr" })).toHaveLength(1);
  });

  it("supports lookup by universe", () => {
    const registry = new ModuleRegistry();
    registry.register(moduleDescriptor());

    expect(registry.getByUniverse("learn")).toHaveLength(1);
    expect(registry.getByUniverse("cases")).toHaveLength(0);
  });

  it("rejects a module that references an unknown universe", () => {
    expect(() =>
      new ModuleRegistry().register(moduleDescriptor({ universe: "new-universe" })),
    ).toThrow('Module "module.alpha" references unknown universe "new-universe"');
  });

  it("rejects a module that references an unknown locale", () => {
    expect(() =>
      new ModuleRegistry().register(moduleDescriptor({ languages: ["es"] })),
    ).toThrow('Module "module.alpha" references unknown locale "es"');
  });

  it("rejects a module that references an unknown jurisdiction", () => {
    expect(() =>
      new ModuleRegistry().register(moduleDescriptor({ jurisdictions: ["canada"] })),
    ).toThrow('Module "module.alpha" references unknown jurisdiction "canada"');
  });

  it("accepts dimensions added through runtime registration", () => {
    const dimensions = createDimensionRegistries();
    dimensions.universes.register({
      id: "new-universe",
      icon: "🧩",
      labelKey: "universe.new",
      order: 20,
    });
    dimensions.locales.register({ id: "es", labelKey: "locale.es", direction: "ltr" });
    dimensions.jurisdictions.register({
      id: "canada",
      nameKey: "jurisdiction.canada",
      countryCode: "CA",
    });
    const registry = new ModuleRegistry(dimensions);

    expect(
      registry.register(
        moduleDescriptor({
          universe: "new-universe",
          languages: ["es"],
          jurisdictions: ["canada"],
        }),
      ).id,
    ).toBe("module.alpha");
  });

  it("rejects unknown module event names", () => {
    expect(() =>
      new ModuleRegistry().register(moduleDescriptor({ events: ["answer.graded", "unknown.event"] })),
    ).toThrow('Module "module.alpha" references unknown event "unknown.event"');
  });
});

describe("AgentRegistry", () => {
  it("rejects duplicate agent ids", () => {
    const registry = new AgentRegistry();
    const descriptor = {
      id: "agent.professor",
      role: "professor",
      personality: { rigor: 0.8 },
      requiredProviderCapabilities: ["reasoning"],
    };
    registry.register(descriptor);

    expect(() => registry.register(descriptor)).toThrow(
      'Agent "agent.professor" is already registered',
    );
  });
});

describe("registry errors", () => {
  it("uses a typed RegistryError for invalid descriptors", () => {
    expect(() => new ModuleRegistry().register({})).toThrow(RegistryError);
  });
});
