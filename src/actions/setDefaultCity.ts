import type { AppContext } from "../types/AppContext.ts";
import { geocode } from "../api/geocoding.ts";
import { ask, pause } from "../presentation/input.ts";
import {
  printCitiesNumbered,
  printCityNotFound,
  printDefaultOptionsHeader,
  printDefaultSetTo,
  printCouldNotSetDefault,
  printInvalidOption,
  printNoNameEntered,
} from "../presentation/output.ts";

export async function setDefaultCity(ctx: AppContext): Promise<void> {
  printDefaultOptionsHeader();
  printCitiesNumbered(ctx.cities, 1);
  const input = ask("\n  Seleccioná una opción: ");
  const idx = Number(input);

  let chosen: string | null = null;
  if (idx === 0) {
    const city = ask("  Ingresá el nombre de la ciudad: ");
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
    chosen = geo.name;
    if (!ctx.cities.some((c) => c.toLowerCase() === chosen!.toLowerCase())) {
      ctx.cities.push(chosen);
      await ctx.saveCities();
    }
  } else if (Number.isInteger(idx) && idx >= 1 && idx <= ctx.cities.length) {
    chosen = ctx.cities[idx - 1] ?? null;
  } else {
    printInvalidOption();
    pause();
    return;
  }

  if (chosen === null) {
    printCouldNotSetDefault();
    pause();
    return;
  }
  ctx.defaultCity = chosen;
  await ctx.saveSettings();
  printDefaultSetTo(chosen);
  pause();
}