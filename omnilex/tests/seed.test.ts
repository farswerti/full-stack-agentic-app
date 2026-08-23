import { describe, expect, it } from "vitest";
import { exampleLearnModule, createPlatformRegistries, universeModules } from "@/lib/core/seed";

describe("platform seed", () => {
  it("registers all twelve universes and the extension proof module", () => {
    const { modules } = createPlatformRegistries();

    expect(universeModules).toHaveLength(12);
    expect(modules.listUniverses()).toHaveLength(12);
    expect(modules.listSubModules("learn")).toEqual([exampleLearnModule]);
    expect(modules.listSubModules("cases")).toEqual([]);
    expect(modules.get("universe.exams")?.nav?.icon).toBe("📝");
    expect(modules.get("universe.knowledge")?.nav?.icon).toBe("🗺️");
    expect(modules.get("universe.community")?.nav?.icon).toBe("👥");
    expect(modules.get("universe.career")?.nav?.icon).toBe("🎯");
    expect(modules.get("universe.future-lab")?.nav?.icon).toBe("🔮");
  });

  it("keeps the shell available while filtering module availability by context", () => {
    const { modules } = createPlatformRegistries();

    expect(modules.listUniverses({ locale: "ar", jurisdiction: "usa" })).toHaveLength(12);
    expect(modules.listSubModules("learn", { locale: "fr", jurisdiction: "france" })).toHaveLength(1);
  });
});
