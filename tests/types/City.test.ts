import { describe, it, expectTypeOf } from "bun:test";
import type { City } from "../../src/types/City.ts";

describe("City", () => {
  it("name es string", () => {
    expectTypeOf<City["name"]>().toBeString();
  });

  it("country es string", () => {
    expectTypeOf<City["country"]>().toBeString();
  });

  it("latitude es number", () => {
    expectTypeOf<City["latitude"]>().toBeNumber();
  });

  it("longitude es number", () => {
    expectTypeOf<City["longitude"]>().toBeNumber();
  });

  it("coincide con su definición estructural", () => {
    expectTypeOf<City>().toEqualTypeOf<{
      name: string;
      country: string;
      latitude: number;
      longitude: number;
    }>();
  });
});