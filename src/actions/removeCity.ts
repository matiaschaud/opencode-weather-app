import type { AppContext } from "../types/AppContext.ts";
import { ask, pause } from "../presentation/input.ts";
import {
  printCitiesNumbered,
  printCityRemoved,
  printCouldNotRemove,
  printInvalidOption,
  printNoCitiesToRemove,
  printRegisteredCitiesHeader,
} from "../presentation/output.ts";

export async function removeCity(ctx: AppContext): Promise<void> {
  if (ctx.cities.length === 0) {
    printNoCitiesToRemove();
    pause();
    return;
  }
  printRegisteredCitiesHeader();
  printCitiesNumbered(ctx.cities, 1);
  const input = ask("\n  Ingresá el número de la ciudad a eliminar: ");
  const idx = Number(input);
  if (!Number.isInteger(idx) || idx < 1 || idx > ctx.cities.length) {
    printInvalidOption();
    pause();
    return;
  }
  const removed = ctx.cities.splice(idx - 1, 1)[0];
  if (removed === undefined) {
    printCouldNotRemove();
    pause();
    return;
  }
  await ctx.saveCities();
  printCityRemoved(removed);
  pause();
}