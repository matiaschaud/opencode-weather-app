import { describe, it, expect } from "bun:test";
import {
  BANNER_LINE,
  DEFAULT_CITIES,
  DEFAULT_SETTINGS,
  MENU_ENTRIES,
  MENU_TITLE,
} from "../../src/utils/constants.ts";

describe("constantes de configuración", () => {
  it("CONFIG_DIR no aplica aquí pero los valores por defecto sí", () => {
    expect(DEFAULT_CITIES).toEqual([]);
    expect(DEFAULT_SETTINGS).toEqual({ defaultCity: null, unit: "C" });
  });

  it("BANNER_LINE y MENU_TITLE son los esperados", () => {
    expect(BANNER_LINE).toBe("═".repeat(40));
    expect(MENU_TITLE).toBe("WEATHER CLI");
  });
});

describe("MENU_ENTRIES", () => {
  it("tiene 7 entradas en el orden correcto", () => {
    expect(MENU_ENTRIES).toHaveLength(7);
    expect(MENU_ENTRIES.map((e) => e.option)).toEqual(["1", "2", "3", "4", "5", "8", "9"]);
  });

  it("opción 1: label fijo", () => {
    expect(MENU_ENTRIES[0]!.label(0, "C")).toBe("  1. Clima de ciudad default");
    expect(MENU_ENTRIES[0]!.label(5, "F")).toBe("  1. Clima de ciudad default");
  });

  it("opción 2: incluye el conteo de ciudades", () => {
    expect(MENU_ENTRIES[1]!.label(0, "C")).toBe("  2. Clima de todas las ciudades (0)");
    expect(MENU_ENTRIES[1]!.label(3, "C")).toBe("  2. Clima de todas las ciudades (3)");
  });

  it("opciones 3, 4, 5: labels fijos", () => {
    expect(MENU_ENTRIES[2]!.label(0, "C")).toBe("  3. Buscar y agregar ciudad");
    expect(MENU_ENTRIES[3]!.label(0, "C")).toBe("  4. Eliminar ciudad");
    expect(MENU_ENTRIES[4]!.label(0, "C")).toBe("  5. Establecer ciudad default");
  });

  it("opción 8: muestra unidad con símbolo de grados", () => {
    expect(MENU_ENTRIES[5]!.label(0, "C")).toBe("  8. Ajustes (°C)");
    expect(MENU_ENTRIES[5]!.label(0, "F")).toBe("  8. Ajustes (°F)");
  });

  it("opción 9: label fijo", () => {
    expect(MENU_ENTRIES[6]!.label(0, "C")).toBe("  9. Salir");
    expect(MENU_ENTRIES[6]!.label(10, "F")).toBe("  9. Salir");
  });
});