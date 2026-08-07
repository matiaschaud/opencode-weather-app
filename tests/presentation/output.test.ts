import { describe, it, expect, beforeEach, afterEach, spyOn } from "bun:test";
import * as output from "../../src/presentation/output.ts";

let logSpy: ReturnType<typeof spyOn>;

beforeEach(() => {
  logSpy = spyOn(console, "log").mockImplementation(() => {});
});

afterEach(() => {
  logSpy.mockRestore();
});

function loggedText(): string {
  return logSpy.mock.calls.map((c: unknown[]) => c.join(" ")).join("\n");
}

describe("printBanner", () => {
  it("imprime la caja con título, separadores y las 7 entradas del menú", () => {
    output.printBanner(2, "C");
    const lines = logSpy.mock.calls.map((c: unknown[]) => c[0] as string);
    expect(lines).toContain(`\n${"═".repeat(40)}`);
    expect(lines).toContain("         WEATHER CLI");
    expect(lines).toContain("═".repeat(40));
    expect(lines.some((l: string) => l.includes("2. Clima de todas las ciudades (2)"))).toBe(true);
    expect(lines.some((l: string) => l.includes("8. Ajustes (°C)"))).toBe(true);
    expect(lines.filter((l: string) => l === "═".repeat(40))).toHaveLength(2);
  });

  it("propaga el conteo de ciudades y la unidad dinámicamente", () => {
    output.printBanner(5, "F");
    expect(loggedText()).toContain("2. Clima de todas las ciudades (5)");
    expect(loggedText()).toContain("8. Ajustes (°F)");
  });
});

describe("printWeather y errores", () => {
  it("printWeather arma el mensaje con unidad", () => {
    output.printWeather("Buenos Aires", "Argentina", 22, "C");
    expect(loggedText()).toContain('La temperatura en Buenos Aires, Argentina es 22°C.');
  });

  it("printCityNotFound cita el nombre", () => {
    output.printCityNotFound("X");
    expect(loggedText()).toContain('No se encontró la ciudad "X".');
  });

  it("printWeatherError nombra la ciudad", () => {
    output.printWeatherError("X", "Y");
    expect(loggedText()).toContain("No se pudo obtener la temperatura para X, Y.");
  });

  it("printNoDefaultCity sugiere la opción 5", () => {
    output.printNoDefaultCity();
    expect(loggedText()).toContain("No hay ciudad default establecida. Usá la opción 5.");
  });

  it("printNoCities imprime la opción de hint indicada", () => {
    output.printNoCities("3");
    expect(loggedText()).toContain("No hay ciudades registradas. Usá la opción 3 para agregar.");
  });
});

describe("listados numerados", () => {
  it("printCitiesNumbered numeriza desde startIndex (default 1)", () => {
    output.printCitiesNumbered(["A", "B"], 1);
    const text = loggedText();
    expect(text).toContain("    1. A");
    expect(text).toContain("    2. B");
  });

  it("printCitiesNumbered respeta startIndex alternativo", () => {
    output.printCitiesNumbered(["A", "B"], 0);
    const text = loggedText();
    expect(text).toContain("    0. A");
    expect(text).toContain("    1. B");
  });

  it("printDefaultOptionsHeader encabeza con la opción 0", () => {
    output.printDefaultOptionsHeader();
    const text = loggedText();
    expect(text).toContain("Opciones para ciudad default:");
    expect(text).toContain("0. Ingresar una nueva ciudad");
  });

  it("printRegisteredCitiesHeader imprime el encabezado", () => {
    output.printRegisteredCitiesHeader();
    expect(loggedText()).toContain("Ciudades registradas:");
  });
});

describe("mensajes de acciones", () => {
  it("printCityAdded / printCityAlreadyRegistered", () => {
    output.printCityAdded("Buenos Aires", "Argentina");
    expect(loggedText()).toContain('Ciudad "Buenos Aires, Argentina" agregada correctamente.');
    output.printCityAlreadyRegistered("Buenos Aires");
    expect(loggedText()).toContain('La ciudad "Buenos Aires" ya está registrada.');
  });

  it("printNoNameEntered / printInvalidOption", () => {
    output.printNoNameEntered();
    expect(loggedText()).toContain("No se ingresó ningún nombre.");
    output.printInvalidOption();
    expect(loggedText()).toContain("Opción inválida.");
  });

  it("printCityRemoved / printCouldNotRemove", () => {
    output.printCityRemoved("X");
    expect(loggedText()).toContain('Ciudad "X" eliminada.');
    output.printCouldNotRemove();
    expect(loggedText()).toContain("No se pudo eliminar la ciudad.");
  });

  it("printDefaultSetTo / printCouldNotSetDefault", () => {
    output.printDefaultSetTo("X");
    expect(loggedText()).toContain('Ciudad default establecida en "X".');
    output.printCouldNotSetDefault();
    expect(loggedText()).toContain("No se pudo establecer la ciudad default.");
  });

  it("printGoodbye", () => {
    output.printGoodbye();
    expect(loggedText()).toContain("¡Hasta luego!");
  });

  it("printInvalidMenuOption", () => {
    output.printInvalidMenuOption();
    expect(loggedText()).toContain("Opción inválida.");
  });
});

describe("ajustes de unidad", () => {
  it("printUnitCurrent muestra la unidad actual", () => {
    output.printUnitCurrent("F");
    expect(loggedText()).toContain("Unidad actual: °F");
  });

  it("printUnitInvalid indica que debe ser C o F", () => {
    output.printUnitInvalid();
    expect(loggedText()).toContain("Opción inválida. Debe ser C o F.");
  });

  it("printUnitChanged confirma el cambio", () => {
    output.printUnitChanged("C");
    expect(loggedText()).toContain("Unidad cambiada a °C.");
  });
});