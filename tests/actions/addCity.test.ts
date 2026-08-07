import { describe, it, expect, beforeEach, afterEach, spyOn } from "bun:test";
import {
  geocodeMock,
  buenosAires,
  setupApiMocks,
  teardownApiMocks,
} from "../helpers/mockApi.ts";
import { makeFakeContext, getCitiesSavedCalls } from "../helpers/fakeContext.ts";

const { addCity } = await import("../../src/actions/addCity.ts");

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