import { describe, it, expect, beforeEach, afterAll } from "bun:test";
import { existsSync, rmSync, readFileSync, mkdirSync, writeFileSync } from "node:fs";
import "../helpers/mockStorage.ts";
import { SETTINGS_PATH, CONFIG_DIR, cleanupTmpDir } from "../helpers/mockStorage.ts";

const { loadSettings, saveSettings, setUnit, setDefaultCity } = await import(
  "../../src/storage/settingsStorage.ts"
);

afterAll(() => cleanupTmpDir());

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