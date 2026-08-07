import { describe, it, expect, beforeEach, afterEach, spyOn } from "bun:test";
import { makeFakeContext, getSettingsSavedCalls } from "../helpers/fakeContext.ts";

const { settings } = await import("../../src/actions/settings.ts");

const originalPromptDescriptor = Object.getOwnPropertyDescriptor(globalThis, "prompt");
let promptQueue: (string | null)[] = [];
let logSpy: ReturnType<typeof spyOn>;

function setPrompt(...values: (string | null)[]): void {
  promptQueue = values;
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

  it("acepta input en minúsculas y lo normaliza a mayúscula", async () => {
    const ctx = makeFakeContext({ unit: "C" });
    setPrompt("f");
    await settings(ctx);
    expect(ctx.unit).toBe("F");
  });
});