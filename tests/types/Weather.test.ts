import { describe, it, expectTypeOf } from "bun:test";
import type { Unit, WeatherResult } from "../../src/types/Weather.ts";

describe("Unit", () => {
  it('es la unión "C" | "F"', () => {
    expectTypeOf<Unit>().toEqualTypeOf<"C" | "F">();
  });
});

describe("WeatherResult", () => {
  it("city es string", () => {
    expectTypeOf<WeatherResult["city"]>().toBeString();
  });

  it("country es string", () => {
    expectTypeOf<WeatherResult["country"]>().toBeString();
  });

  it("temperature es number", () => {
    expectTypeOf<WeatherResult["temperature"]>().toBeNumber();
  });

  it("unit es Unit", () => {
    expectTypeOf<WeatherResult["unit"]>().toEqualTypeOf<Unit>();
  });

  it("coincide con su definición estructural", () => {
    expectTypeOf<WeatherResult>().toEqualTypeOf<{
      city: string;
      country: string;
      temperature: number;
      unit: Unit;
    }>();
  });
});