import { describe, it, expect } from "bun:test";
import { formatTemperature, formatCityName } from "../../src/utils/format.ts";

describe("formatTemperature", () => {
  it("formatea grados Celsius", () => {
    expect(formatTemperature(20, "C")).toBe("20°C");
  });

  it("formatea grados Fahrenheit", () => {
    expect(formatTemperature(68, "F")).toBe("68°F");
  });

  it("formatea números negativos", () => {
    expect(formatTemperature(-5, "C")).toBe("-5°C");
  });

  it("formatea decimales", () => {
    expect(formatTemperature(12.5, "C")).toBe("12.5°C");
  });
});

describe("formatCityName", () => {
  it("une nombre y país con coma", () => {
    expect(formatCityName("Buenos Aires", "Argentina")).toBe("Buenos Aires, Argentina");
  });

  it("propaga strings vacíos", () => {
    expect(formatCityName("", "")).toBe(", ");
  });
});