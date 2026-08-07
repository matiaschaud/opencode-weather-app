import { mkdir, writeFile } from "node:fs/promises";
import { DEFAULT_SETTINGS, CONFIG_DIR, SETTINGS_PATH } from "../utils/constants.ts";
import type { Settings } from "../utils/constants.ts";
import type { Unit } from "../types/Weather.ts";

export async function loadSettings(): Promise<Settings> {
  const file = Bun.file(SETTINGS_PATH);
  if (!(await file.exists())) return { ...DEFAULT_SETTINGS };
  try {
    const data = await file.json() as Partial<Settings>;
    return {
      defaultCity: typeof data.defaultCity === "string" ? data.defaultCity : null,
      unit: data.unit === "F" ? "F" : "C",
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export async function saveSettings(settings: Settings): Promise<void> {
  await mkdir(CONFIG_DIR, { recursive: true });
  await writeFile(SETTINGS_PATH, JSON.stringify(settings, null, 2));
}

export async function setUnit(unit: Unit): Promise<void> {
  const current = await loadSettings();
  await saveSettings({ ...current, unit });
}

export async function setDefaultCity(defaultCity: string | null): Promise<void> {
  const current = await loadSettings();
  await saveSettings({ ...current, defaultCity });
}