import { describe, it, expectTypeOf } from "bun:test";
import type { MenuOption } from "../../src/types/MenuOption.ts";

describe("MenuOption", () => {
  it('es la unión "1" | "2" | "3" | "4" | "5" | "8" | "9"', () => {
    expectTypeOf<MenuOption>().toEqualTypeOf<"1" | "2" | "3" | "4" | "5" | "8" | "9">();
  });

  it('no incluye "6"', () => {
    expectTypeOf<"6">().not.toMatchTypeOf<MenuOption>();
  });

  it('no incluye "7"', () => {
    expectTypeOf<"7">().not.toMatchTypeOf<MenuOption>();
  });
});