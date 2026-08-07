import { describe, it, expect, beforeEach, afterEach, spyOn } from "bun:test";
import { makeFakeContext } from "../helpers/fakeContext.ts";

const { listCities } = await import("../../src/actions/listCities.ts");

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

describe("listCities", () => {
  it("muestra mensaje si no hay ciudades registradas", async () => {
    const ctx = makeFakeContext({ cities: [] });
    await listCities(ctx);
    expect(loggedText()).toContain("No hay ciudades para eliminar");
  });

  it("imprime el encabezado y la lista numerada cuando hay ciudades", async () => {
    const ctx = makeFakeContext({ cities: ["Rosario", "Cordoba"] });
    await listCities(ctx);
    const text = loggedText();
    expect(text).toContain("Ciudades registradas:");
    expect(text).toContain("1. Rosario");
    expect(text).toContain("2. Cordoba");
  });

  it("invoca pause al finalizar", async () => {
    const ctx = makeFakeContext({ cities: ["A"] });
    setPrompt("");
    await listCities(ctx);
    expect(promptQueue).toHaveLength(0);
  });
});