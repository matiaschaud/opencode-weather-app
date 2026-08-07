import { describe, it, expect } from "bun:test";
import { Colors } from "../../src/utils/colors.ts";

describe("Colors", () => {
  it("mapea nombres a códigos ANSI correctos", () => {
    expect(Colors.reset).toBe("\x1b[0m");
    expect(Colors.bold).toBe("\x1b[1m");
    expect(Colors.dim).toBe("\x1b[2m");
    expect(Colors.red).toBe("\x1b[31m");
    expect(Colors.green).toBe("\x1b[32m");
    expect(Colors.yellow).toBe("\x1b[33m");
    expect(Colors.blue).toBe("\x1b[34m");
    expect(Colors.cyan).toBe("\x1b[36m");
  });

  it("inicia con la secuencia ESC y termina reset con 0", () => {
    for (const code of Object.values(Colors)) {
      expect(code.startsWith("\x1b[")).toBe(true);
    }
  });
});