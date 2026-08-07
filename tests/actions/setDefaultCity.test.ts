import { describe, it, expect, beforeEach, afterEach, spyOn } from "bun:test";
import {
  geocodeMock,
  buenosAires,
  setupApiMocks,
  teardownApiMocks,
} from "../helpers/mockApi.ts";
import {
  makeFakeContext,
  getCitiesSavedCalls,
  getSettingsSavedCalls,
} from "../helpers/fakeContext.ts";

const { setDefaultCity } = await import("../../src/actions/setDefaultCity.ts");

const originalPromptDescriptor = Object.getOwnPropertyDescriptor(globalThis, "prompt");
let promptQueue: (string | null)[] = [];
let logSpy: ReturnType<typeof spyOn>;

function setPrompt(...values: (string | null)[]): void {
  promptQueue = values;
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