import { describe, it, expect, beforeEach } from "vitest";
import { useAppStore } from "@/store/index";

describe("useAppStore", () => {
  beforeEach(() => {
    // Reset store to initial state before each test
    useAppStore.setState({
      sidebarOpen: true,
      currentOrganizationId: null,
      preferences: {
        theme: "system",
        language: "en",
        notifications: true,
        compactMode: false,
      },
    });
  });

  describe("sidebar", () => {
    it("defaults to open", () => {
      expect(useAppStore.getState().sidebarOpen).toBe(true);
    });

    it("setSidebarOpen sets the sidebar state", () => {
      useAppStore.getState().setSidebarOpen(false);
      expect(useAppStore.getState().sidebarOpen).toBe(false);

      useAppStore.getState().setSidebarOpen(true);
      expect(useAppStore.getState().sidebarOpen).toBe(true);
    });

    it("toggleSidebar inverts the sidebar state", () => {
      expect(useAppStore.getState().sidebarOpen).toBe(true);

      useAppStore.getState().toggleSidebar();
      expect(useAppStore.getState().sidebarOpen).toBe(false);

      useAppStore.getState().toggleSidebar();
      expect(useAppStore.getState().sidebarOpen).toBe(true);
    });
  });

  describe("currentOrganization", () => {
    it("defaults to null", () => {
      expect(useAppStore.getState().currentOrganizationId).toBeNull();
    });

    it("setCurrentOrganization sets the org id", () => {
      useAppStore.getState().setCurrentOrganization("org-123");
      expect(useAppStore.getState().currentOrganizationId).toBe("org-123");
    });

    it("setCurrentOrganization clears with null", () => {
      useAppStore.getState().setCurrentOrganization("org-123");
      useAppStore.getState().setCurrentOrganization(null);
      expect(useAppStore.getState().currentOrganizationId).toBeNull();
    });
  });

  describe("preferences", () => {
    it("has correct defaults", () => {
      const prefs = useAppStore.getState().preferences;
      expect(prefs).toEqual({
        theme: "system",
        language: "en",
        notifications: true,
        compactMode: false,
      });
    });

    it("updatePreferences merges partial updates", () => {
      useAppStore.getState().updatePreferences({ theme: "dark" });

      const prefs = useAppStore.getState().preferences;
      expect(prefs.theme).toBe("dark");
      expect(prefs.language).toBe("en");
      expect(prefs.notifications).toBe(true);
    });

    it("updatePreferences handles multiple fields", () => {
      useAppStore.getState().updatePreferences({
        theme: "light",
        compactMode: true,
        language: "fr",
      });

      const prefs = useAppStore.getState().preferences;
      expect(prefs.theme).toBe("light");
      expect(prefs.compactMode).toBe(true);
      expect(prefs.language).toBe("fr");
      expect(prefs.notifications).toBe(true);
    });

    it("resetPreferences restores defaults", () => {
      useAppStore.getState().updatePreferences({
        theme: "dark",
        compactMode: true,
      });

      useAppStore.getState().resetPreferences();

      const prefs = useAppStore.getState().preferences;
      expect(prefs).toEqual({
        theme: "system",
        language: "en",
        notifications: true,
        compactMode: false,
      });
    });
  });
});
