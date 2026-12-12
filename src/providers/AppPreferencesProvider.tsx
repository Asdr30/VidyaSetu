import { createContext, type ReactNode, useContext, useEffect, useMemo, useState } from "react";
import { useColorScheme } from "react-native";

import {
  getAppPreferences,
  completeOnboarding,
  initializeDatabase,
  saveAppPreferences,
  type AppPreferences,
  type ThemeMode,
} from "@/lib/reminder-db";

export type AppColors = {
  background: string;
  surface: string;
  surfaceMuted: string;
  text: string;
  mutedText: string;
  subtleText: string;
  border: string;
  primary: string;
  primarySoft: string;
  primaryText: string;
  inverseText: string;
  overlay: string;
};

const lightColors: AppColors = {
  background: "#F5F8FF",
  surface: "#FFFFFF",
  surfaceMuted: "#F3F6FB",
  text: "#17233A",
  mutedText: "#75829A",
  subtleText: "#8290A5",
  border: "#E4EAF5",
  primary: "#1F62DB",
  primarySoft: "#EAF2FF",
  primaryText: "#183B80",
  inverseText: "#FFFFFF",
  overlay: "rgba(16, 31, 55, 0.42)",
};

const darkColors: AppColors = {
  background: "#101927",
  surface: "#182438",
  surfaceMuted: "#223149",
  text: "#F3F7FF",
  mutedText: "#B3C0D4",
  subtleText: "#90A0B9",
  border: "#2C3B53",
  primary: "#7EAEFF",
  primarySoft: "#223B64",
  primaryText: "#BFD7FF",
  inverseText: "#101927",
  overlay: "rgba(0, 0, 0, 0.6)",
};

type PreferencesContextValue = {
  preferences: AppPreferences;
  colors: AppColors;
  isDark: boolean;
  isReady: boolean;
  updateDisplayName: (displayName: string) => Promise<void>;
  updateThemeMode: (themeMode: ThemeMode) => Promise<void>;
  finishOnboarding: (displayName: string) => Promise<void>;
};

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

export function AppPreferencesProvider({ children }: { children: ReactNode }) {
  const deviceScheme = useColorScheme();
  const [preferences, setPreferences] = useState<AppPreferences>({ displayName: "Aarav", themeMode: "system", hasCompletedOnboarding: false });
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    async function loadPreferences() {
      await initializeDatabase();
      setPreferences(await getAppPreferences());
      setIsReady(true);
    }
    void loadPreferences();
  }, []);

  const isDark = preferences.themeMode === "dark" || (preferences.themeMode === "system" && deviceScheme === "dark");
  const colors = isDark ? darkColors : lightColors;

  const value = useMemo<PreferencesContextValue>(() => ({
    preferences,
    colors,
    isDark,
    isReady,
    async updateDisplayName(displayName) {
      const next = { ...preferences, displayName: displayName.trim() || "Aarav" };
      setPreferences(next);
      await saveAppPreferences(next);
    },
    async updateThemeMode(themeMode) {
      const next = { ...preferences, themeMode };
      setPreferences(next);
      await saveAppPreferences(next);
    },
    async finishOnboarding(displayName) {
      const next = { ...preferences, displayName: displayName.trim() || "Friend", hasCompletedOnboarding: true };
      setPreferences(next);
      await completeOnboarding(next);
    },
  }), [colors, isDark, isReady, preferences]);

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function useAppPreferences() {
  const context = useContext(PreferencesContext);
  if (!context) throw new Error("useAppPreferences must be used inside AppPreferencesProvider");
  return context;
}
