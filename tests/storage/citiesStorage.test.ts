import { describe, it, expect, beforeEach, afterAll } from "bun:test";
import { existsSync, rmSync, readFileSync, mkdirSync, writeFileSync } from "node:fs";
import "../helpers/mockStorage.ts";
import { CITIES_PATH, CONFIG_DIR, cleanupTmpDir } from "../helpers/mockStorage.ts";

const { loadCities, saveCities } = await import("../../src/storage/citiesStorage.ts");

afterAll(() => cleanupTmpDir());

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