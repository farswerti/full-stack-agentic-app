import { describe, expect, it } from "vitest";
import {
  ProviderCapabilityUnavailableError,
  ProviderRegistry,
  ProviderResolver,
} from "@/lib/core/registries";
import { StubAIProvider } from "@/lib/core/providers";

describe("ProviderRegistry and ProviderResolver", () => {
  it("rejects duplicate provider ids", () => {
    const registry = new ProviderRegistry();
    const provider = new StubAIProvider();
    registry.register(provider);

    expect(() => registry.register(provider)).toThrow('Provider "stub" is already registered');
  });

  it("resolves configured providers by capability", async () => {
    const registry = new ProviderRegistry();
    const provider = new StubAIProvider();
    registry.register(provider);

    const resolved = new ProviderResolver(registry).resolve("reasoning");
    expect(resolved).toBe(provider);
    await expect(resolved.complete("test")).resolves.toContain("test");
  });

  it("throws a typed error when no provider supports a capability", () => {
    const registry = new ProviderRegistry();
    expect(() => new ProviderResolver(registry).resolve("speech")).toThrow(
      ProviderCapabilityUnavailableError,
    );
    expect(() => new ProviderResolver(registry).resolve("speech")).toThrow(
      'No AI provider is configured for capability "speech"',
    );
  });
});
