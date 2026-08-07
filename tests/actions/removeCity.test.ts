import { describe, it, expect, beforeEach, afterEach, spyOn } from "bun:test";
import { makeFakeContext, getCitiesSavedCalls } from "../helpers/fakeContext.ts";

const { removeCity } = await import("../../src/actions/removeCity.ts");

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

  it("rechaza índice 0 (fuera de rango)", async () => {
    const ctx = makeFakeContext({ cities: ["A", "B"] });
    setPrompt("0");
    await removeCity(ctx);
    expect(ctx.cities).toEqual(["A", "B"]);
  });

  it("rechaza índice mayor que length", async () => {
    const ctx = makeFakeContext({ cities: ["A", "B"] });
    setPrompt("5");
    await removeCity(ctx);
    expect(ctx.cities).toEqual(["A", "B"]);
    expect(getCitiesSavedCalls(ctx)).toHaveLength(0);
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