import type { AppContext } from "../types/AppContext.ts";
import { geocode } from "../api/geocoding.ts";
import { getTemperature } from "../api/weather.ts";
import { pause } from "../presentation/input.ts";
import {
  printCityNotFound,
  printNoCities,
  printNoDefaultCity,
  printWeather,
  printWeatherError,
} from "../presentation/output.ts";

export async function getWeatherFor(city: string, unit: AppContext["unit"]): Promise<void> {
  const geo = await geocode(city);
  if (!geo) {
    printCityNotFound(city);
    return;
  }
  const temp = await getTemperature(geo.latitude, geo.longitude, unit);
  if (temp === null) {
    printWeatherError(geo.name, geo.country);
    return;
  }
  printWeather(geo.name, geo.country, temp, unit);
}

export async function getWeatherDefault(ctx: AppContext): Promise<void> {
  if (!ctx.defaultCity) {
    printNoDefaultCity();
    pause();
    return;
  }
  await getWeatherFor(ctx.defaultCity, ctx.unit);
  pause();
}

export async function getWeatherAll(ctx: AppContext): Promise<void> {
  if (ctx.cities.length === 0) {
    printNoCities("3");
    pause();
    return;
  }
  for (const city of ctx.cities) {
    await getWeatherFor(city, ctx.unit);
  }
  pause();
}