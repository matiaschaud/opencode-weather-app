import { homedir } from "node:os";
import { join } from "node:path";
import type { Unit } from "../types/Weather.ts";

export const CONFIG_DIR = join(homedir(), ".config", "weather-cli");
export const CITIES_PATH = join(CONFIG_DIR, "cities.json");
export const SETTINGS_PATH = join(CONFIG_DIR, "settings.json");

export const DEFAULT_CITIES: string[] = [];

export interface Settings {
  defaultCity: string | null;
  unit: Unit;
}

export const DEFAULT_SETTINGS: Settings = {
  defaultCity: null,
  unit: "C",
};

export const BANNER_LINE = "════════════════════════════════════════";

import type { MenuOption } from "../types/MenuOption.ts";

export const MENU_TITLE = "WEATHER CLI";

export const MENU_ENTRIES: ReadonlyArray<{ option: MenuOption; label: (count: number, unit: Unit) => string }> = [
  { option: "1", label: () => "  1. Clima de ciudad default" },
  { option: "2", label: (count) => `  2. Clima de todas las ciudades (${count})` },
  { option: "3", label: () => "  3. Buscar y agregar ciudad" },
  { option: "4", label: () => "  4. Eliminar ciudad" },
  { option: "5", label: () => "  5. Establecer ciudad default" },
  { option: "8", label: (_count, unit) => `  8. Ajustes (°${unit})` },
  { option: "9", label: () => "  9. Salir" },
];