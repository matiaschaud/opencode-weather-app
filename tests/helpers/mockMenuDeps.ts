import { mock } from "bun:test";
import { join } from "node:path";

export const askMock = mock<(q: string) => string>(() => "");
export const pauseMock = mock<() => void>(() => {});
export const printBannerMock = mock<(count: number, unit: "C" | "F") => void>(() => {});
export const printGoodbyeMock = mock<() => void>(() => {});
export const printInvalidMenuOptionMock = mock<() => void>(() => {});
export const getWeatherDefaultMock = mock<(ctx: unknown) => Promise<void>>(async () => {});
export const getWeatherAllMock = mock<(ctx: unknown) => Promise<void>>(async () => {});
export const addCityMock = mock<(ctx: unknown) => Promise<void>>(async () => {});
export const removeCityMock = mock<(ctx: unknown) => Promise<void>>(async () => {});
export const setDefaultCityMock = mock<(ctx: unknown) => Promise<void>>(async () => {});
export const settingsMock = mock<(ctx: unknown) => Promise<void>>(async () => {});
export const loadCitiesMock = mock<() => Promise<string[]>>(async () => []);
export const saveCitiesMock = mock<(cities: string[]) => Promise<void>>(async () => {});
export const loadSettingsMock = mock<
  () => Promise<{ defaultCity: string | null; unit: "C" | "F" }>
>(async () => ({ defaultCity: null, unit: "C" }));
export const saveSettingsMock = mock<(s: unknown) => Promise<void>>(async () => {});

mock.module(join(import.meta.dir, "../../src/storage/citiesStorage.ts"), () => ({
  loadCities: loadCitiesMock,
  saveCities: saveCitiesMock,
}));
mock.module(join(import.meta.dir, "../../src/storage/settingsStorage.ts"), () => ({
  loadSettings: loadSettingsMock,
  saveSettings: saveSettingsMock,
}));
mock.module(join(import.meta.dir, "../../src/presentation/input.ts"), () => ({
  ask: askMock,
  pause: pauseMock,
}));
mock.module(join(import.meta.dir, "../../src/presentation/output.ts"), () => ({
  printBanner: printBannerMock,
  printGoodbye: printGoodbyeMock,
  printInvalidMenuOption: printInvalidMenuOptionMock,
  printWeather: () => {},
  printCityNotFound: () => {},
  printWeatherError: () => {},
  printNoDefaultCity: () => {},
  printNoCities: () => {},
  printNoCitiesToRemove: () => {},
  printCityAdded: () => {},
  printCityAlreadyRegistered: () => {},
  printNoNameEntered: () => {},
  printInvalidOption: () => {},
  printCityRemoved: () => {},
  printCouldNotRemove: () => {},
  printDefaultSetTo: () => {},
  printCouldNotSetDefault: () => {},
  printDefaultOptionsHeader: () => {},
  printCitiesNumbered: () => {},
  printRegisteredCitiesHeader: () => {},
  printUnitCurrent: () => {},
  printUnitInvalid: () => {},
  printUnitChanged: () => {},
}));
mock.module(join(import.meta.dir, "../../src/actions/getWeather.ts"), () => ({
  getWeatherDefault: getWeatherDefaultMock,
  getWeatherAll: getWeatherAllMock,
}));
mock.module(join(import.meta.dir, "../../src/actions/addCity.ts"), () => ({
  addCity: addCityMock,
}));
mock.module(join(import.meta.dir, "../../src/actions/removeCity.ts"), () => ({
  removeCity: removeCityMock,
}));
mock.module(join(import.meta.dir, "../../src/actions/setDefaultCity.ts"), () => ({
  setDefaultCity: setDefaultCityMock,
}));
mock.module(join(import.meta.dir, "../../src/actions/settings.ts"), () => ({
  settings: settingsMock,
}));

export const allMenuMocks = [
  askMock,
  pauseMock,
  printBannerMock,
  printGoodbyeMock,
  printInvalidMenuOptionMock,
  getWeatherDefaultMock,
  getWeatherAllMock,
  addCityMock,
  removeCityMock,
  setDefaultCityMock,
  settingsMock,
  loadCitiesMock,
  saveCitiesMock,
  loadSettingsMock,
  saveSettingsMock,
];

export function resetMenuMocks(): void {
  allMenuMocks.forEach((m) => m.mockReset());
  loadCitiesMock.mockImplementation(async () => []);
  loadSettingsMock.mockImplementation(async () => ({ defaultCity: null, unit: "C" as const }));
  saveCitiesMock.mockImplementation(async () => {});
  saveSettingsMock.mockImplementation(async () => {});
  for (const m of [
    getWeatherDefaultMock,
    getWeatherAllMock,
    addCityMock,
    removeCityMock,
    setDefaultCityMock,
    settingsMock,
  ]) {
    m.mockImplementation(async () => {});
  }
}