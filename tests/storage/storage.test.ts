import { describe, it, expect, beforeEach, afterAll, mock } from "bun:test";
import { existsSync, mkdtempSync, rmSync, readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const TMP_DIR = mkdtempSync(join(tmpdir(), "weather-storage-"));
const CONFIG_DIR = TMP_DIR;
const CITIES_PATH = join(CONFIG_DIR, "cities.json");
const SETTINGS_PATH = join(CONFIG_DIR, "settings.json");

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

const { loadCities, saveCities } = await import("../../src/storage/citiesStorage.ts");
const { loadSettings, saveSettings, setUnit, setDefaultCity } = await import(
  "../../src/storage/settingsStorage.ts"
);

afterAll(() => {
  rmSync(TMP_DIR, { recursive: true, force: true });
});

describe("citiesStorage", () => {
  beforeEach(() => {
    if (existsSync(CITIES_PATH)) rmSync(CITIES_PATH);
  });

  it("loadCities devuelve [] cuando no existe el archivo", async () => {
    const result = await loadCities();
    expect(result).toEqual([]);
  });

  it("saveCities escribe el array en disco y loadCities lo recupera", async () => {
    await saveCities(["Buenos Aires", "Cordoba"]);
    expect(existsSync(CITIES_PATH)).toBe(true);
    const result = await loadCities();
    expect(result).toEqual(["Buenos Aires", "Cordoba"]);
  });

  it("loadCities filtra valores no-string", async () => {
    mkdirSync(CONFIG_DIR, { recursive: true });
    writeFileSync(CITIES_PATH, JSON.stringify(["A", 123, true, "B"], null, 2));
    const result = await loadCities();
    expect(result).toEqual(["A", "B"]);
  });

  it("loadCities cae al default cuando el JSON está corrupto", async () => {
    mkdirSync(CONFIG_DIR, { recursive: true });
    writeFileSync(CITIES_PATH, "{no es json");
    const result = await loadCities();
    expect(result).toEqual([]);
  });

  it("loadCities cae al default cuando data no es array", async () => {
    mkdirSync(CONFIG_DIR, { recursive: true });
    writeFileSync(CITIES_PATH, JSON.stringify({ cities: ["A"] }));
    const result = await loadCities();
    expect(result).toEqual([]);
  });

  it("saveCities crea el directorio CONFIG_DIR si no existe", async () => {
    if (existsSync(CONFIG_DIR)) rmSync(CONFIG_DIR, { recursive: true });
    await saveCities(["X"]);
    expect(existsSync(CONFIG_DIR)).toBe(true);
    expect(existsSync(CITIES_PATH)).toBe(true);
    const onDisk = JSON.parse(readFileSync(CITIES_PATH, "utf-8"));
    expect(onDisk).toEqual(["X"]);
  });
});

describe("settingsStorage", () => {
  beforeEach(() => {
    if (existsSync(SETTINGS_PATH)) rmSync(SETTINGS_PATH);
  });

  it("loadSettings devuelve DEFAULT_SETTINGS cuando no existe el archivo", async () => {
    const result = await loadSettings();
    expect(result).toEqual({ defaultCity: null, unit: "C" });
  });

  it("saveSettings escribe y loadSettings recupera", async () => {
    await saveSettings({ defaultCity: "Buenos Aires", unit: "F" });
    const result = await loadSettings();
    expect(result).toEqual({ defaultCity: "Buenos Aires", unit: "F" });
  });

  it("loadSettings normaliza unit inválido a C", async () => {
    mkdirSync(CONFIG_DIR, { recursive: true });
    writeFileSync(SETTINGS_PATH, JSON.stringify({ defaultCity: "X", unit: "K" }));
    const result = await loadSettings();
    expect(result.unit).toBe("C");
    expect(result.defaultCity).toBe("X");
  });

  it("loadSettings normaliza defaultCity no-string a null", async () => {
    mkdirSync(CONFIG_DIR, { recursive: true });
    writeFileSync(SETTINGS_PATH, JSON.stringify({ defaultCity: 123, unit: "F" }));
    const result = await loadSettings();
    expect(result.defaultCity).toBeNull();
  });

  it("loadSettings cae al default cuando JSON corrupto", async () => {
    mkdirSync(CONFIG_DIR, { recursive: true });
    writeFileSync(SETTINGS_PATH, "{ corrupto");
    const result = await loadSettings();
    expect(result).toEqual({ defaultCity: null, unit: "C" });
  });

  it("saveSettings crea CONFIG_DIR y escribe el JSON", async () => {
    if (existsSync(CONFIG_DIR)) rmSync(CONFIG_DIR, { recursive: true });
    await saveSettings({ defaultCity: "Cba", unit: "C" });
    expect(existsSync(SETTINGS_PATH)).toBe(true);
    const onDisk = JSON.parse(readFileSync(SETTINGS_PATH, "utf-8"));
    expect(onDisk).toEqual({ defaultCity: "Cba", unit: "C" });
  });

  it("setUnit aplica read-modify-write sobre el settings existente", async () => {
    await saveSettings({ defaultCity: "Rosario", unit: "C" });
    await setUnit("F");
    const result = await loadSettings();
    expect(result.unit).toBe("F");
    expect(result.defaultCity).toBe("Rosario");
  });

  it("setDefaultCity aplica read-modify-write conservando la unidad", async () => {
    await saveSettings({ defaultCity: null, unit: "F" });
    await setDefaultCity("Mendoza");
    const result = await loadSettings();
    expect(result.defaultCity).toBe("Mendoza");
    expect(result.unit).toBe("F");
  });

  it("setDefaultCity acepta null para limpiar la default", async () => {
    await saveSettings({ defaultCity: "X", unit: "C" });
    await setDefaultCity(null);
    const result = await loadSettings();
    expect(result.defaultCity).toBeNull();
  });
});