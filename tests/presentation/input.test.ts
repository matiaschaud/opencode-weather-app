import { describe, it, expect, beforeEach, afterEach } from "bun:test";
import { ask, pause } from "../../src/presentation/input.ts";

type PromptFn = (query: string, defaultValue?: string) => string | null;
const originalDescriptor = Object.getOwnPropertyDescriptor(globalThis, "prompt");

function setPrompt(fn: PromptFn): void {
  Object.defineProperty(globalThis, "prompt", {
    configurable: true,
    writable: true,
    value: fn,
  });
}

function restorePrompt(): void {
  if (originalDescriptor) {
    Object.defineProperty(globalThis, "prompt", originalDescriptor);
  }
}

describe("ask", () => {
  beforeEach(() => {
    // No-op; cada test define su propio prompt
  });
  afterEach(() => restorePrompt());

  it("trima y devuelve lo que retorna prompt", () => {
    let captured: string | undefined;
    setPrompt((q: string) => {
      captured = q;
      return "  hola  ";
    });
    expect(ask("Q?")).toBe("hola");
    expect(captured).toBe("Q?");
  });

  it("devuelve '' cuando prompt devuelve null (cancelado)", () => {
    setPrompt(() => null);
    expect(ask("Q?")).toBe("");
  });

  it("devuelve '' para entrada solo con espacios", () => {
    setPrompt(() => "   ");
    expect(ask("Q?")).toBe("");
  });
});

describe("pause", () => {
  afterEach(() => restorePrompt());

  it("invoca prompt con el mensaje 'Presioná Enter...'", () => {
    let captured: string | undefined;
    setPrompt((q: string) => {
      captured = q;
      return "";
    });
    pause();
    expect(typeof captured).toBe("string");
    expect(captured).toContain("Presioná Enter para volver al menú");
  });
});