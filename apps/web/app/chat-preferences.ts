"use client";
import { useLayoutEffect, useState, useSyncExternalStore } from "react";

export type Preferences = {
  theme: "day" | "night" | "system";
  size: 16 | 18 | 20;
  hideEmail: boolean;
  enterSends: boolean;
  shortcuts: boolean;
};
export const defaults: Preferences = {
  theme: "day",
  size: 16,
  hideEmail: false,
  enterSends: true,
  shortcuts: true,
};
const key = "atlas.chat.preferences.v1";
const prefersDark = "(prefers-color-scheme: dark)";
function watchTheme(update: () => void) {
  const media = matchMedia(prefersDark);
  media.addEventListener("change", update);
  return () => media.removeEventListener("change", update);
}
function read(): Preferences {
  const parsed = JSON.parse(localStorage.getItem(key) || "null");
  const theme = parsed?.theme ?? localStorage.getItem("atlas.theme");
  return {
    theme: theme === "system" || theme === "night" ? theme : "day",
    size: parsed?.size === 18 || parsed?.size === 20 ? parsed.size : 16,
    hideEmail: parsed?.hideEmail === true,
    enterSends: parsed?.enterSends !== false,
    shortcuts: parsed?.shortcuts !== false,
  };
}
export function usePreferences() {
  const [stored, set] = useState<Preferences | null>(null);
  const preferences = stored ?? defaults;
  const [temporary, flag] = useState(false);
  const systemDark = useSyncExternalStore(
    watchTheme,
    () => matchMedia(prefersDark).matches,
    () => false,
  );
  useLayoutEffect(() => {
    function load() {
      try {
        set(read());
        flag(false);
      } catch {
        set(defaults);
        flag(true);
      }
    }
    load();
    function changed(e: StorageEvent) {
      if (e.key === key || e.key === null) load();
    }
    window.addEventListener("storage", changed);
    return () => {
      window.removeEventListener("storage", changed);
    };
  }, []);
  const dark =
    preferences.theme === "system" ? systemDark : preferences.theme === "night";
  useLayoutEffect(() => {
    if (stored)
      document.documentElement.toggleAttribute("data-atlas-night", dark);
  }, [stored, dark]);
  function updatePreferences(patch: Partial<Preferences>) {
    const next = { ...preferences, ...patch };
    set(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
      flag(false);
    } catch {
      flag(true);
    }
  }
  function changeTheme() {
    updatePreferences({ theme: dark ? "day" : "night" });
  }
  return { preferences, temporary, updatePreferences, dark, changeTheme };
}
export type PreferenceControls = Pick<
  ReturnType<typeof usePreferences>,
  "preferences" | "temporary" | "updatePreferences"
>;
export const avatarTones = [
  "Azul",
  "Verde",
  "Violeta",
  "Terracota",
  "Grafite",
] as const;
export function initials(name: string) {
  const parts = name
    .trim()
    .split(/[ ._-]+/)
    .filter(Boolean);
  return (
    [parts[0], parts.length > 1 ? parts.at(-1) : ""]
      .map((s) => Array.from(s || "")[0] || "")
      .join("")
      .toLocaleUpperCase("pt-BR") || "A"
  );
}
