import type { AIProvider } from "@/lib/core/registries";

export class StubAIProvider implements AIProvider {
  readonly id = "stub";
  readonly model = "omnilex-stub-1";
  readonly capabilities = ["reasoning", "fast", "translation", "embeddings", "speech"] as const;

  async complete(prompt: string): Promise<string> {
    return `Stub response for: ${prompt}`;
  }
}
