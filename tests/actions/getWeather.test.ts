import { describe, it, expect, beforeEach, afterEach, spyOn } from "bun:test";
import {
  geocodeMock,
  getTemperatureMock,
  buenosAires,
  setupApiMocks,
  teardownApiMocks,
} from "../helpers/mockApi.ts";
import { makeFakeContext } from "../helpers/fakeContext.ts";

const { getWeatherFor, getWeatherDefault, getWeatherAll } = await import(
  "../../src/actions/getWeather.ts"
);

const originalPromptDescriptor = Object.getOwnPropertyDescriptor(globalThis, "prompt");
let promptQueue: (string | null)[] = [];
let logSpy: ReturnType<typeof spyOn>;

function setPrompt(...values: (string | null)[]): void {
  promptQueue = values;
}

function loggedText(): string {
  return logSpy.mock.calls.map((c: unknown[]) => c.join(" ")).join("\n");
}

beforeEach(() => {
  setupApiMocks();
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
  teardownApiMocks();
  if (originalPromptDescriptor) {
    Object.defineProperty(globalThis, "prompt", originalPromptDescriptor);
  }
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