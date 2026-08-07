import { mock } from "bun:test";
import type { AppContext } from "../../src/types/AppContext.ts";
import type { Unit } from "../../src/types/Weather.ts";

export interface FakeContextOptions {
  cities?: string[];
  defaultCity?: string | null;
  unit?: Unit;
}

export function makeFakeContext(opts: FakeContextOptions = {}): AppContext {
  const cities = [...(opts.cities ?? [])];
  let defaultCity = opts.defaultCity ?? null;
  let unit = opts.unit ?? "C";

  const saveCities = mock(async () => {
    citiesSavedCalls.push([...cities]);
  });
  const saveSettings = mock(async () => {
    settingsSavedCalls.push({ defaultCity, unit });
  });

  const citiesSavedCalls: string[][] = [];
  const settingsSavedCalls: Array<{ defaultCity: string | null; unit: Unit }> = [];

  return {
    get cities() {
      return cities;
    },
    set cities(value: string[]) {
      cities.length = 0;
      cities.push(...value);
    },
    get defaultCity() {
      return defaultCity;
    },
    set defaultCity(value: string | null) {
      defaultCity = value;
    },
    get unit() {
      return unit;
    },
    set unit(value: Unit) {
      unit = value;
    },
    saveCities,
    saveSettings,
    __citiesSavedCalls: citiesSavedCalls,
    __settingsSavedCalls: settingsSavedCalls,
  } as unknown as AppContext;
}

export function getCitiesSavedCalls(ctx: AppContext): string[][] {
  return (ctx as unknown as { __citiesSavedCalls: string[][] }).__citiesSavedCalls;
}

export function getSettingsSavedCalls(
  ctx: AppContext,
): Array<{ defaultCity: string | null; unit: Unit }> {
  return (ctx as unknown as { __settingsSavedCalls: Array<{ defaultCity: string | null; unit: Unit }> })
    .__settingsSavedCalls;
}