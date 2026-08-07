import { describe, it, expectTypeOf } from "bun:test";
import type { AppState, AppContext } from "../../src/types/AppContext.ts";
import type { Unit } from "../../src/types/Weather.ts";

describe("AppState", () => {
  it("cities es string[]", () => {
    expectTypeOf<AppState["cities"]>().toEqualTypeOf<string[]>();
  });

  it("defaultCity es string | null", () => {
    expectTypeOf<AppState["defaultCity"]>().toEqualTypeOf<string | null>();
  });

  it("unit es Unit", () => {
    expectTypeOf<AppState["unit"]>().toEqualTypeOf<Unit>();
  });
});

describe("AppContext", () => {
  it("extiende AppState", () => {
    expectTypeOf<AppContext>().toMatchTypeOf<AppState>();
  });

  it("saveCities es () => Promise<void>", () => {
    expectTypeOf<AppContext["saveCities"]>().toEqualTypeOf<() => Promise<void>>();
  });

  it("saveSettings es () => Promise<void>", () => {
    expectTypeOf<AppContext["saveSettings"]>().toEqualTypeOf<() => Promise<void>>();
  });

  it("coincide con su definición estructural", () => {
    expectTypeOf<AppContext>().toEqualTypeOf<{
      cities: string[];
      defaultCity: string | null;
      unit: Unit;
      saveCities: () => Promise<void>;
      saveSettings: () => Promise<void>;
    }>();
  });
});