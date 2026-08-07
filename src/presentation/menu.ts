import type { AppContext } from "../types/AppContext.ts";
import { loadCities, saveCities } from "../storage/citiesStorage.ts";
import { loadSettings, saveSettings } from "../storage/settingsStorage.ts";
import type { Settings } from "../utils/constants.ts";
import { ask } from "./input.ts";
import { printBanner, printGoodbye, printInvalidMenuOption } from "./output.ts";
import { getWeatherDefault, getWeatherAll } from "../actions/getWeather.ts";
import { addCity } from "../actions/addCity.ts";
import { removeCity } from "../actions/removeCity.ts";
import { setDefaultCity } from "../actions/setDefaultCity.ts";
import { settings } from "../actions/settings.ts";

async function buildContext(): Promise<AppContext> {
  const cities = await loadCities();
  const loaded: Settings = await loadSettings();
  const ctx: AppContext = {
    cities,
    defaultCity: loaded.defaultCity,
    unit: loaded.unit,
    saveCities: async () => {
      await saveCities(ctx.cities);
    },
    saveSettings: async () => {
      await saveSettings({ defaultCity: ctx.defaultCity, unit: ctx.unit });
    },
  };
  return ctx;
}

export async function main(): Promise<void> {
  const ctx = await buildContext();

  while (true) {
    console.clear();
    printBanner(ctx.cities.length, ctx.unit);
    const option = ask("  Selecciona una opción: ");

    switch (option) {
      case "1":
        await getWeatherDefault(ctx);
        break;
      case "2":
        await getWeatherAll(ctx);
        break;
      case "3":
        await addCity(ctx);
        break;
      case "4":
        await removeCity(ctx);
        break;
      case "5":
        await setDefaultCity(ctx);
        break;
      case "8":
        await settings(ctx);
        break;
      case "9":
        printGoodbye();
        process.exit(0);
      default:
        printInvalidMenuOption();
        break;
    }
  }
}