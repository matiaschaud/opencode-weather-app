import { describe, it, expect, mock, beforeEach, afterEach, spyOn, type Mock } from "bun:test";

import * as citiesStorage from "../../src/storage/citiesStorage.ts";
import * as settingsStorage from "../../src/storage/settingsStorage.ts";
import * as inputModule from "../../src/presentation/input.ts";
import * as outputModule from "../../src/presentation/output.ts";
import * as getWeatherModule from "../../src/actions/getWeather.ts";
import * as addCityModule from "../../src/actions/addCity.ts";
import * as removeCityModule from "../../src/actions/removeCity.ts";
import * as setDefaultCityModule from "../../src/actions/setDefaultCity.ts";
import * as settingsModule from "../../src/actions/settings.ts";
import { main } from "../../src/presentation/menu.ts";

let askMock: Mock<(q: string) => string>;
let pauseMock: Mock<() => void>;
let printBannerMock: Mock<(count: number, unit: "C" | "F") => void>;
let printGoodbyeMock: Mock<() => void>;
let printInvalidMenuOptionMock: Mock<() => void>;
let getWeatherDefaultMock: Mock<(ctx: unknown) => Promise<void>>;
let getWeatherAllMock: Mock<(ctx: unknown) => Promise<void>>;
let addCityMock: Mock<(ctx: unknown) => Promise<void>>;
let removeCityMock: Mock<(ctx: unknown) => Promise<void>>;
let setDefaultCityMock: Mock<(ctx: unknown) => Promise<void>>;
let settingsMock: Mock<(ctx: unknown) => Promise<void>>;
let loadCitiesMock: Mock<() => Promise<string[]>>;
let saveCitiesMock: Mock<(cities: string[]) => Promise<void>>;
let loadSettingsMock: Mock<() => Promise<{ defaultCity: string | null; unit: "C" | "F" }>>;
let saveSettingsMock: Mock<(s: unknown) => Promise<void>>;

let clearSpy: ReturnType<typeof spyOn>;
let exitSpy: ReturnType<typeof spyOn>;

beforeEach(() => {
  askMock = spyOn(inputModule, "ask").mockImplementation(() => "") as unknown as Mock<(q: string) => string>;
  pauseMock = spyOn(inputModule, "pause").mockImplementation(() => {}) as unknown as Mock<() => void>;
  printBannerMock = spyOn(outputModule, "printBanner").mockImplementation(() => {}) as unknown as Mock<(count: number, unit: "C" | "F") => void>;
  printGoodbyeMock = spyOn(outputModule, "printGoodbye").mockImplementation(() => {}) as unknown as Mock<() => void>;
  printInvalidMenuOptionMock = spyOn(outputModule, "printInvalidMenuOption").mockImplementation(() => {}) as unknown as Mock<() => void>;
  getWeatherDefaultMock = spyOn(getWeatherModule, "getWeatherDefault").mockImplementation(async () => {}) as unknown as Mock<(ctx: unknown) => Promise<void>>;
  getWeatherAllMock = spyOn(getWeatherModule, "getWeatherAll").mockImplementation(async () => {}) as unknown as Mock<(ctx: unknown) => Promise<void>>;
  addCityMock = spyOn(addCityModule, "addCity").mockImplementation(async () => {}) as unknown as Mock<(ctx: unknown) => Promise<void>>;
  removeCityMock = spyOn(removeCityModule, "removeCity").mockImplementation(async () => {}) as unknown as Mock<(ctx: unknown) => Promise<void>>;
  setDefaultCityMock = spyOn(setDefaultCityModule, "setDefaultCity").mockImplementation(async () => {}) as unknown as Mock<(ctx: unknown) => Promise<void>>;
  settingsMock = spyOn(settingsModule, "settings").mockImplementation(async () => {}) as unknown as Mock<(ctx: unknown) => Promise<void>>;
  loadCitiesMock = spyOn(citiesStorage, "loadCities").mockImplementation(async () => []) as unknown as Mock<() => Promise<string[]>>;
  saveCitiesMock = spyOn(citiesStorage, "saveCities").mockImplementation(async () => {}) as unknown as Mock<(cities: string[]) => Promise<void>>;
  loadSettingsMock = spyOn(settingsStorage, "loadSettings").mockImplementation(async () => ({ defaultCity: null, unit: "C" as const })) as unknown as Mock<() => Promise<{ defaultCity: string | null; unit: "C" | "F" }>>;
  saveSettingsMock = spyOn(settingsStorage, "saveSettings").mockImplementation(async () => {}) as unknown as Mock<(s: unknown) => Promise<void>>;

  clearSpy = spyOn(console, "clear").mockImplementation(() => {});
  exitSpy = spyOn(process, "exit").mockImplementation((() => {
    throw new Error("__EXIT__");
  }) as never);
});

afterEach(() => {
  clearSpy.mockRestore();
  exitSpy.mockRestore();
  [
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
  ].forEach((s) => s.mockRestore());
});

function setOptions(...opts: string[]): void {
  for (const opt of opts) askMock.mockReturnValueOnce(opt);
}

async function runMain(): Promise<void> {
  try {
    await main();
  } catch (e) {
    if (e instanceof Error && e.message !== "__EXIT__") throw e;
  }
}

describe("menu.main - dispatch por opción", () => {
  it("opción 1 → getWeatherDefault", async () => {
    setOptions("1", "9");
    await runMain();
    expect(getWeatherDefaultMock).toHaveBeenCalledTimes(1);
    expect(printGoodbyeMock).toHaveBeenCalledTimes(1);
    expect(exitSpy).toHaveBeenCalledWith(0);
  });

  it("opción 2 → getWeatherAll", async () => {
    setOptions("2", "9");
    await runMain();
    expect(getWeatherAllMock).toHaveBeenCalledTimes(1);
  });

  it("opción 3 → addCity", async () => {
    setOptions("3", "9");
    await runMain();
    expect(addCityMock).toHaveBeenCalledTimes(1);
  });

  it("opción 4 → removeCity", async () => {
    setOptions("4", "9");
    await runMain();
    expect(removeCityMock).toHaveBeenCalledTimes(1);
  });

  it("opción 5 → setDefaultCity", async () => {
    setOptions("5", "9");
    await runMain();
    expect(setDefaultCityMock).toHaveBeenCalledTimes(1);
  });

  it("opción 8 → settings", async () => {
    setOptions("8", "9");
    await runMain();
    expect(settingsMock).toHaveBeenCalledTimes(1);
  });

  it("opción 9 → printGoodbye + process.exit(0) sin llamar acciones", async () => {
    setOptions("9");
    await runMain();
    expect(printGoodbyeMock).toHaveBeenCalledTimes(1);
    expect(exitSpy).toHaveBeenCalledWith(0);
    expect(getWeatherDefaultMock).not.toHaveBeenCalled();
  });

  it("opción inválida → printInvalidMenuOption y continúa el loop", async () => {
    setOptions("x", "9");
    await runMain();
    expect(printInvalidMenuOptionMock).toHaveBeenCalledTimes(1);
    expect(printGoodbyeMock).toHaveBeenCalledTimes(1);
  });

  it("buildContext carga cities y settings al iniciar", async () => {
    setOptions("9");
    await runMain();
    expect(loadCitiesMock).toHaveBeenCalledTimes(1);
    expect(loadSettingsMock).toHaveBeenCalledTimes(1);
    expect(printBannerMock.mock.calls[0]?.[0]).toBe(0);
  });

  it("printBanner recibe el conteo de ciudades cargadas", async () => {
    loadCitiesMock.mockResolvedValueOnce(["A", "B", "C"]);
    setOptions("9");
    await runMain();
    expect(printBannerMock.mock.calls[0]?.[0]).toBe(3);
  });
});