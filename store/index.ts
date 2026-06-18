import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

// ============================================================
// Types
// ============================================================

export interface UserPreferences {
  theme: "light" | "dark" | "system";
  language: string;
  notifications: boolean;
  compactMode: boolean;
}

export interface AppState {
  // UI State
  sidebarOpen: boolean;
  currentOrganizationId: string | null;

  // User preferences (persisted)
  preferences: UserPreferences;

  // Actions
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;
  setCurrentOrganization: (id: string | null) => void;
  updatePreferences: (preferences: Partial<UserPreferences>) => void;
  resetPreferences: () => void;
}

const defaultPreferences: UserPreferences = {
  theme: "system",
  language: "en",
  notifications: true,
  compactMode: false,
};

// ============================================================
// Store
// ============================================================

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      // Initial state
      sidebarOpen: true,
      currentOrganizationId: null,
      preferences: defaultPreferences,

      // Actions
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
      setCurrentOrganization: (id) => set({ currentOrganizationId: id }),
      updatePreferences: (newPrefs) =>
        set((state) => ({
          preferences: { ...state.preferences, ...newPrefs },
        })),
      resetPreferences: () => set({ preferences: defaultPreferences }),
    }),
    {
      name: "app-storage",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (state) => ({
        preferences: state.preferences,
        currentOrganizationId: state.currentOrganizationId,
      }),
    }
  )
);

// Rehydrate on client mount (handles SSR skip)
if (typeof window !== "undefined") {
  useAppStore.persist.rehydrate();
}

// Selector hooks for optimal re-renders
export const usePreferences = () => useAppStore((state) => state.preferences);
export const useSidebar = () =>
  useAppStore((state) => ({
    open: state.sidebarOpen,
    toggle: state.toggleSidebar,
    setOpen: state.setSidebarOpen,
  }));
