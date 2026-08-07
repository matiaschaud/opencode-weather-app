import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { mock } from "bun:test";

export const TMP_DIR = mkdtempSync(join(tmpdir(), "weather-storage-"));
export const CONFIG_DIR = TMP_DIR;
export const CITIES_PATH = join(CONFIG_DIR, "cities.json");
export const SETTINGS_PATH = join(CONFIG_DIR, "settings.json");

mock.module(join(import.meta.dir, "../../src/utils/constants.ts"), () => ({
  CONFIG_DIR,
  CITIES_PATH,
  SETTINGS_PATH,
  DEFAULT_CITIES: [] as string[],
  DEFAULT_SETTINGS: { defaultCity: null, unit: "C" as const },
  BANNER_LINE: "═".repeat(40),
  MENU_TITLE: "WEATHER CLI",
  MENU_ENTRIES: [
    { option: "1", label: () => "  1. Clima de ciudad default" },
    { option: "2", label: (count: number) => `  2. Clima de todas las ciudades (${count})` },
    { option: "3", label: () => "  3. Buscar y agregar ciudad" },
    { option: "4", label: () => "  4. Eliminar ciudad" },
    { option: "5", label: () => "  5. Establecer ciudad default" },
    { option: "8", label: (_count: number, unit: string) => `  8. Ajustes (°${unit})` },
    { option: "9", label: () => "  9. Salir" },
  ],
}));

export function cleanupTmpDir(): void {
  rmSync(TMP_DIR, { recursive: true, force: true });
}