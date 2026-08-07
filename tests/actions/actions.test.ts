import { describe, it, expect, mock, beforeEach, afterEach, spyOn } from "bun:test";
import { join } from "node:path";
import type { City } from "../../src/types/City.ts";
import type { Unit } from "../../src/types/Weather.ts";

const geocodeMock = mock<(city: string) => Promise<City | null>>(async () => null);
const getTemperatureMock = mock<(lat: number, lon: number, unit: Unit) => Promise<number | null>>(
  async () => null,
);

mock.module(join(import.meta.dir, "../../src/api/geocoding.ts"), () => ({
  geocode: geocodeMock,
}));
mock.module(join(import.meta.dir, "../../src/api/weather.ts"), () => ({
  getTemperature: getTemperatureMock,
}));

const { addCity } = await import("../../src/actions/addCity.ts");
const { removeCity } = await import("../../src/actions/removeCity.ts");
const { setDefaultCity } = await import("../../src/actions/setDefaultCity.ts");
const { settings } = await import("../../src/actions/settings.ts");
const { getWeatherFor, getWeatherDefault, getWeatherAll } = await import(
  "../../src/actions/getWeather.ts"
);
const { makeFakeContext, getCitiesSavedCalls, getSettingsSavedCalls } = await import(
  "../helpers/fakeContext.ts"
);

const originalPromptDescriptor = Object.getOwnPropertyDescriptor(globalThis, "prompt");
let promptQueue: (string | null)[] = [];

function setPrompt(...values: (string | null)[]): void {
  promptQueue = values;
}

let logSpy: ReturnType<typeof spyOn>;

beforeEach(() => {
  geocodeMock.mockReset();
  getTemperatureMock.mockReset();
  promptQueue = [];
  Object.defineProperty(globalThis, "prompt", {
    configurable: true,
    writable: true,
    value: (_q: string) => promptQueue.shift() ?? "",
  });
  logSpy = spyOn(console, "log").mockImplementation(() => {});
});

afterEach(() => {
  logSpy.mockRestore();
  if (originalPromptDescriptor) {
    Object.defineProperty(globalThis, "prompt", originalPromptDescriptor);
  }
});

function loggedText(): string {
  return logSpy.mock.calls.map((c: unknown[]) => c.join(" ")).join("\n");
}

const buenosAires: City = {
  name: "Buenos Aires",
  country: "Argentina",
  latitude: -34.61315,
  longitude: -58.37723,
};

describe("addCity", () => {
  it("no hace nada si el input es vacío", async () => {
    const ctx = makeFakeContext({ cities: [] });
    setPrompt("");
    await addCity(ctx);
    expect(geocodeMock).not.toHaveBeenCalled();
    expect(ctx.cities).toEqual([]);
  });

  it("muestra error si geocode devuelve null", async () => {
    const ctx = makeFakeContext({ cities: [] });
    setPrompt("Narnia");
    geocodeMock.mockResolvedValueOnce(null);
    await addCity(ctx);
    expect(ctx.cities).toEqual([]);
    expect(getCitiesSavedCalls(ctx)).toHaveLength(0);
    expect(loggedText()).toContain("No se encontró la ciudad");
  });

  it("agrega la ciudad nueva y persiste", async () => {
    const ctx = makeFakeContext({ cities: [] });
    setPrompt("Buenos Aires");
    geocodeMock.mockResolvedValueOnce(buenosAires);
    await addCity(ctx);
    expect(ctx.cities).toEqual(["Buenos Aires"]);
    expect(getCitiesSavedCalls(ctx)).toHaveLength(1);
    expect(getCitiesSavedCalls(ctx)[0]).toEqual(["Buenos Aires"]);
  });

  it("rechaza duplicados insensibles a mayúsculas", async () => {
    const ctx = makeFakeContext({ cities: ["Buenos Aires"] });
    setPrompt("buenos aires");
    geocodeMock.mockResolvedValueOnce(buenosAires);
    await addCity(ctx);
    expect(ctx.cities).toEqual(["Buenos Aires"]);
    expect(getCitiesSavedCalls(ctx)).toHaveLength(0);
    expect(loggedText()).toContain("ya está registrada");
  });
});

describe("removeCity", () => {
  it("muestra mensaje si no hay ciudades", async () => {
    const ctx = makeFakeContext({ cities: [] });
    await removeCity(ctx);
    expect(promptQueue).toHaveLength(0);
    expect(loggedText()).toContain("No hay ciudades para eliminar");
  });

  it("rechaza índice inválido (no entero)", async () => {
    const ctx = makeFakeContext({ cities: ["A", "B"] });
    setPrompt("abc");
    await removeCity(ctx);
    expect(ctx.cities).toEqual(["A", "B"]);
    expect(getCitiesSavedCalls(ctx)).toHaveLength(0);
  });

  it("rechaza índice fuera de rango (0 o > length)", async () => {
    const ctx = makeFakeContext({ cities: ["A", "B"] });
    setPrompt("0");
    await removeCity(ctx);
    expect(ctx.cities).toEqual(["A", "B"]);

    const ctx2 = makeFakeContext({ cities: ["A", "B"] });
    setPrompt("5");
    await removeCity(ctx2);
    expect(ctx2.cities).toEqual(["A", "B"]);
  });

  it("elimina la ciudad en el índice dado y persiste", async () => {
    const ctx = makeFakeContext({ cities: ["A", "B", "C"] });
    setPrompt("2");
    await removeCity(ctx);
    expect(ctx.cities).toEqual(["A", "C"]);
    expect(getCitiesSavedCalls(ctx)).toHaveLength(1);
    expect(getCitiesSavedCalls(ctx)[0]).toEqual(["A", "C"]);
    expect(loggedText()).toContain('"B" eliminada');
  });
});

describe("setDefaultCity", () => {
  it("rechaza opción inválida", async () => {
    const ctx = makeFakeContext({ cities: ["A"] });
    setPrompt("xyz");
    await setDefaultCity(ctx);
    expect(ctx.defaultCity).toBeNull();
    expect(getSettingsSavedCalls(ctx)).toHaveLength(0);
  });

  it("selecciona ciudad existente por índice y persiste settings", async () => {
    const ctx = makeFakeContext({ cities: ["Rosario", "Cordoba"] });
    setPrompt("2");
    await setDefaultCity(ctx);
    expect(ctx.defaultCity).toBe("Cordoba");
    expect(getSettingsSavedCalls(ctx)).toHaveLength(1);
    expect(getSettingsSavedCalls(ctx)[0]).toEqual({ defaultCity: "Cordoba", unit: "C" });
  });

  it("opción 0 + ciudad nueva: geocoded, agrega a cities y setea default", async () => {
    const ctx = makeFakeContext({ cities: [] });
    setPrompt("0", "Buenos Aires");
    geocodeMock.mockResolvedValueOnce(buenosAires);
    await setDefaultCity(ctx);
    expect(ctx.cities).toEqual(["Buenos Aires"]);
    expect(ctx.defaultCity).toBe("Buenos Aires");
    expect(getSettingsSavedCalls(ctx)).toHaveLength(1);
  });

  it("opción 0 + input vacío: aborta sin persistar", async () => {
    const ctx = makeFakeContext({ cities: [] });
    setPrompt("0", "");
    await setDefaultCity(ctx);
    expect(ctx.defaultCity).toBeNull();
    expect(getSettingsSavedCalls(ctx)).toHaveLength(0);
  });

  it("opción 0 + geocode null: aborta", async () => {
    const ctx = makeFakeContext({ cities: [] });
    setPrompt("0", "Narnia");
    geocodeMock.mockResolvedValueOnce(null);
    await setDefaultCity(ctx);
    expect(ctx.defaultCity).toBeNull();
    expect(getSettingsSavedCalls(ctx)).toHaveLength(0);
  });

  it("opción 0 + ciudad ya registrada: no vuelve a agregar pero setea default", async () => {
    const ctx = makeFakeContext({ cities: ["Buenos Aires"] });
    setPrompt("0", "Buenos Aires");
    geocodeMock.mockResolvedValueOnce(buenosAires);
    await setDefaultCity(ctx);
    expect(ctx.cities).toEqual(["Buenos Aires"]);
    expect(getCitiesSavedCalls(ctx)).toHaveLength(0);
    expect(ctx.defaultCity).toBe("Buenos Aires");
  });
});

describe("settings", () => {
  it("cambia a F y persiste", async () => {
    const ctx = makeFakeContext({ unit: "C" });
    setPrompt("f");
    await settings(ctx);
    expect(ctx.unit).toBe("F");
    expect(getSettingsSavedCalls(ctx)).toHaveLength(1);
    expect(getSettingsSavedCalls(ctx)[0]).toEqual({ defaultCity: null, unit: "F" });
  });

  it("persiste con la defaultCity existente", async () => {
    const ctx = makeFakeContext({ defaultCity: "X", unit: "C" });
    setPrompt("C");
    await settings(ctx);
    expect(ctx.unit).toBe("C");
    expect(getSettingsSavedCalls(ctx)[0]).toEqual({ defaultCity: "X", unit: "C" });
  });

  it("rechaza input inválido", async () => {
    const ctx = makeFakeContext({ unit: "C" });
    setPrompt("K");
    await settings(ctx);
    expect(ctx.unit).toBe("C");
    expect(getSettingsSavedCalls(ctx)).toHaveLength(0);
  });
});

describe("getWeatherFor", () => {
  it("geocode → getTemperature → printWeather en happy path", async () => {
    geocodeMock.mockResolvedValueOnce(buenosAires);
    getTemperatureMock.mockResolvedValueOnce(22);
    await getWeatherFor("Buenos Aires", "C");
    expect(geocodeMock).toHaveBeenCalledWith("Buenos Aires");
    expect(getTemperatureMock).toHaveBeenCalledWith(buenosAires.latitude, buenosAires.longitude, "C");
    expect(loggedText()).toContain("La temperatura en Buenos Aires, Argentina es 22°C.");
  });

  it("imprime city not found si geocode null", async () => {
    geocodeMock.mockResolvedValueOnce(null);
    await getWeatherFor("X", "C");
    expect(getTemperatureMock).not.toHaveBeenCalled();
    expect(loggedText()).toContain('No se encontró la ciudad "X".');
  });

  it("imprime weather error si getTemperature null", async () => {
    geocodeMock.mockResolvedValueOnce(buenosAires);
    getTemperatureMock.mockResolvedValueOnce(null);
    await getWeatherFor("Buenos Aires", "C");
    expect(loggedText()).toContain("No se pudo obtener la temperatura");
  });
});

describe("getWeatherDefault", () => {
  it("si no hay defaultCity, imprime noDefaultCity y no llama geocode", async () => {
    const ctx = makeFakeContext({ defaultCity: null });
    await getWeatherDefault(ctx);
    expect(geocodeMock).not.toHaveBeenCalled();
    expect(loggedText()).toContain("No hay ciudad default");
  });

  it("si hay defaultCity, delega en getWeatherFor con la unidad del ctx", async () => {
    const ctx = makeFakeContext({ defaultCity: "Buenos Aires", unit: "F" });
    geocodeMock.mockResolvedValueOnce(buenosAires);
    getTemperatureMock.mockResolvedValueOnce(72);
    await getWeatherDefault(ctx);
    expect(geocodeMock).toHaveBeenCalledWith("Buenos Aires");
    expect(getTemperatureMock).toHaveBeenCalledWith(buenosAires.latitude, buenosAires.longitude, "F");
  });
});

describe("getWeatherAll", () => {
  it("sin ciudades, imprime noCities con la opción de hint", async () => {
    const ctx = makeFakeContext({ cities: [] });
    await getWeatherAll(ctx);
    expect(geocodeMock).not.toHaveBeenCalled();
    expect(loggedText()).toContain("No hay ciudades registradas. Usá la opción 3");
  });

  it("con varias ciudades, itera llamando getWeatherFor para cada una", async () => {
    const ctx = makeFakeContext({ cities: ["Rosario", "Cordoba"], unit: "C" });
    geocodeMock.mockResolvedValue({ name: "X", country: "Y", latitude: 1, longitude: 2 });
    getTemperatureMock.mockResolvedValueOnce(10);
    getTemperatureMock.mockResolvedValueOnce(20);
    await getWeatherAll(ctx);
    expect(geocodeMock).toHaveBeenCalledTimes(2);
    expect(geocodeMock.mock.calls[0]![0]).toBe("Rosario");
    expect(geocodeMock.mock.calls[1]![0]).toBe("Cordoba");
  });
});