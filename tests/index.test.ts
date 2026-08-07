import { describe, it, expect, beforeEach, afterEach, spyOn, type Mock } from "bun:test";
import * as menuModule from "../src/presentation/menu.ts";

let mainMock: Mock<() => Promise<void>>;

beforeEach(() => {
  mainMock = spyOn(menuModule, "main").mockImplementation(async () => {}) as unknown as Mock<() => Promise<void>>;
});

afterEach(() => {
  mainMock.mockRestore();
});

describe("src/index.ts", () => {
  it("invoca main() al cargar el módulo", async () => {
    await import("../src/index.ts");
    expect(mainMock).toHaveBeenCalledTimes(1);
  });
});