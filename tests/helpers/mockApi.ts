import { mock, spyOn, type Mock } from "bun:test";
import type { City } from "../../src/types/City.ts";
import type { Unit } from "../../src/types/Weather.ts";
import * as geocodingModule from "../../src/api/geocoding.ts";
import * as weatherModule from "../../src/api/weather.ts";

export let geocodeMock: Mock<(city: string) => Promise<City | null>>;
export let getTemperatureMock: Mock<
  (lat: number, lon: number, unit: Unit) => Promise<number | null>
>;

export function setupApiMocks(): void {
  geocodeMock = spyOn(geocodingModule, "geocode").mockImplementation(
    async () => null,
  ) as unknown as Mock<(city: string) => Promise<City | null>>;
  getTemperatureMock = spyOn(
    weatherModule,
    "getTemperature",
  ).mockImplementation(async () => null) as unknown as Mock<
    (lat: number, lon: number, unit: Unit) => Promise<number | null>
  >;
}

export function teardownApiMocks(): void {
  geocodeMock.mockRestore();
  getTemperatureMock.mockRestore();
}

export const buenosAires: City = {
  name: "Buenos Aires",
  country: "Argentina",
  latitude: -34.61315,
  longitude: -58.37723,
};