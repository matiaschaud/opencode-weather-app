import type { AppContext } from "../types/AppContext.ts";
import { geocode } from "../api/geocoding.ts";
import { ask, pause } from "../presentation/input.ts";
import {
  printCityAdded,
  printCityAlreadyRegistered,
  printCityNotFound,
  printNoNameEntered,
} from "../presentation/output.ts";

export async function addCity(ctx: AppContext): Promise<void> {
  const city = ask("\n  Ingresá el nombre de la ciudad: ");
  if (city === "") {
    printNoNameEntered();
    pause();
    return;
  }
  const geo = await geocode(city);
  if (!geo) {
    printCityNotFound(city);
    pause();
    return;
  }
  if (ctx.cities.some((c) => c.toLowerCase() === geo.name.toLowerCase())) {
    printCityAlreadyRegistered(geo.name);
    pause();
    return;
  }
  ctx.cities.push(geo.name);
  await ctx.saveCities();
  printCityAdded(geo.name, geo.country);
  pause();
}