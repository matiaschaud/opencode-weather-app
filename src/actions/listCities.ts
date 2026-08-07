import type { AppContext } from "../types/AppContext.ts";
import { pause } from "../presentation/input.ts";
import {
  printCitiesNumbered,
  printNoCitiesToRemove,
  printRegisteredCitiesHeader,
} from "../presentation/output.ts";

export async function listCities(ctx: AppContext): Promise<void> {
  if (ctx.cities.length === 0) {
    printNoCitiesToRemove();
    pause();
    return;
  }
  printRegisteredCitiesHeader();
  printCitiesNumbered(ctx.cities, 1);
  pause();
}