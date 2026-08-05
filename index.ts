import { homedir } from "node:os";
import { join } from "node:path";
import { mkdir, writeFile } from "node:fs/promises";

type Unit = "C" | "F";

interface Config {
  defaultCity: string | null;
  cities: string[];
  unit: Unit;
}

interface GeocodeResult {
  name: string;
  country: string;
  latitude: number;
  longitude: number;
}

const CONFIG_DIR = join(homedir(), ".config", "weather-cli");
const CONFIG_PATH = join(CONFIG_DIR, "config.json");

const DEFAULT_CONFIG: Config = {
  defaultCity: null,
  cities: [],
  unit: "C",
};

async function loadConfig(): Promise<Config> {
  const file = Bun.file(CONFIG_PATH);
  if (!(await file.exists())) return { ...DEFAULT_CONFIG };
  try {
    const data = await file.json();
    return {
      defaultCity: typeof data.defaultCity === "string" ? data.defaultCity : null,
      cities: Array.isArray(data.cities) ? data.cities.filter((c: unknown) => typeof c === "string") : [],
      unit: data.unit === "F" ? "F" : "C",
    };
  } catch {
    return { ...DEFAULT_CONFIG };
  }
}

async function saveConfig(config: Config): Promise<void> {
  await mkdir(CONFIG_DIR, { recursive: true });
  await writeFile(CONFIG_PATH, JSON.stringify(config, null, 2));
}

async function geocode(city: string): Promise<GeocodeResult | null> {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=es&format=json`;
  const res = await fetch(url);
  if (!res.ok) return null;
  const data = await res.json() as { results?: Array<{ name: string; country: string; latitude: number; longitude: number }> };
  const first = data.results?.[0];
  if (!first) return null;
  return {
    name: first.name,
    country: first.country,
    latitude: first.latitude,
    longitude: first.longitude,
  };
}

async function getTemperature(lat: number, lon: number, unit: Unit): Promise<number | null> {
  const tempUnit = unit === "F" ? "fahrenheit" : "celsius";
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m&temperature_unit=${tempUnit}`;
  const res = await fetch(url);
  if (!res.ok) return null;
  const data = await res.json() as { current?: { temperature_2m?: number } };
  const temp = data.current?.temperature_2m;
  return typeof temp === "number" ? temp : null;
}

async function fetchWeather(city: string, unit: Unit): Promise<void> {
  const geo = await geocode(city);
  if (!geo) {
    console.log(`\n  No se encontró la ciudad "${city}".`);
    return;
  }
  const temp = await getTemperature(geo.latitude, geo.longitude, unit);
  if (temp === null) {
    console.log(`\n  No se pudo obtener la temperatura para ${geo.name}, ${geo.country}.`);
    return;
  }
  console.log(`\n  La temperatura en ${geo.name}, ${geo.country} es ${temp}°${unit}.`);
}

function ask(question: string): string {
  const value = prompt(question);
  return value === null ? "" : value.trim();
}

function printBanner(config: Config): void {
  const unitSymbol = `°${config.unit}`;
  console.log("\n════════════════════════════════════════");
  console.log("         WEATHER CLI");
  console.log("════════════════════════════════════════");
  console.log("  1. Clima de ciudad default");
  console.log(`  2. Clima de todas las ciudades (${config.cities.length})`);
  console.log("  3. Buscar y agregar ciudad");
  console.log("  4. Eliminar ciudad");
  console.log("  5. Establecer ciudad default");
  console.log(`  8. Ajustes (${unitSymbol})`);
  console.log("  9. Salir");
  console.log("════════════════════════════════════════");
}

function pause(): void {
  prompt("\n  Presioná Enter para volver al menú...");
}

async function weatherDefault(config: Config): Promise<void> {
  if (!config.defaultCity) {
    console.log("\n  No hay ciudad default establecida. Usá la opción 5.");
    pause();
    return;
  }
  await fetchWeather(config.defaultCity, config.unit);
  pause();
}

async function weatherAll(config: Config): Promise<void> {
  if (config.cities.length === 0) {
    console.log("\n  No hay ciudades registradas. Usá la opción 3 para agregar.");
    pause();
    return;
  }
  for (const city of config.cities) {
    await fetchWeather(city, config.unit);
  }
  pause();
}

async function addCity(config: Config): Promise<void> {
  const city = ask("\n  Ingresá el nombre de la ciudad: ");
  if (city === "") {
    console.log("  No se ingresó ningún nombre.");
    pause();
    return;
  }
  const geo = await geocode(city);
  if (!geo) {
    console.log(`\n  No se encontró la ciudad "${city}".`);
    pause();
    return;
  }
  if (config.cities.some((c) => c.toLowerCase() === geo.name.toLowerCase())) {
    console.log(`\n  La ciudad "${geo.name}" ya está registrada.`);
    pause();
    return;
  }
  config.cities.push(geo.name);
  await saveConfig(config);
  console.log(`\n  Ciudad "${geo.name}, ${geo.country}" agregada correctamente.`);
  pause();
}

async function removeCity(config: Config): Promise<void> {
  if (config.cities.length === 0) {
    console.log("\n  No hay ciudades para eliminar.");
    pause();
    return;
  }
  console.log("\n  Ciudades registradas:");
  config.cities.forEach((city, i) => console.log(`    ${i + 1}. ${city}`));
  const input = ask("\n  Ingresá el número de la ciudad a eliminar: ");
  const idx = Number(input);
  if (!Number.isInteger(idx) || idx < 1 || idx > config.cities.length) {
    console.log("  Opción inválida.");
    pause();
    return;
  }
  const removed = config.cities.splice(idx - 1, 1)[0];
  if (removed === undefined) {
    console.log("  No se pudo eliminar la ciudad.");
    pause();
    return;
  }
  await saveConfig(config);
  console.log(`\n  Ciudad "${removed}" eliminada.`);
  pause();
}

async function setDefault(config: Config): Promise<void> {
  console.log("\n  Opciones para ciudad default:");
  console.log("    0. Ingresar una nueva ciudad");
  config.cities.forEach((city, i) => console.log(`    ${i + 1}. ${city}`));
  const input = ask("\n  Seleccioná una opción: ");
  const idx = Number(input);

  let chosen: string | null = null;
  if (idx === 0) {
    const city = ask("  Ingresá el nombre de la ciudad: ");
    if (city === "") {
      console.log("  No se ingresó ningún nombre.");
      pause();
      return;
    }
    const geo = await geocode(city);
    if (!geo) {
      console.log(`\n  No se encontró la ciudad "${city}".`);
      pause();
      return;
    }
    chosen = geo.name;
    if (!config.cities.some((c) => c.toLowerCase() === chosen!.toLowerCase())) {
      config.cities.push(chosen);
    }
  } else if (Number.isInteger(idx) && idx >= 1 && idx <= config.cities.length) {
    chosen = config.cities[idx - 1] ?? null;
  } else {
    console.log("  Opción inválida.");
    pause();
    return;
  }

  if (chosen === null) {
    console.log("  No se pudo establecer la ciudad default.");
    pause();
    return;
  }
  config.defaultCity = chosen;
  await saveConfig(config);
  console.log(`\n  Ciudad default establecida en "${chosen}".`);
  pause();
}

async function settings(config: Config): Promise<void> {
  console.log(`\n  Unidad actual: °${config.unit}`);
  const input = ask("  Cambiar a (C/F): ").toUpperCase();
  if (input !== "C" && input !== "F") {
    console.log("  Opción inválida. Debe ser C o F.");
    pause();
    return;
  }
  config.unit = input;
  await saveConfig(config);
  console.log(`\n  Unidad cambiada a °${config.unit}.`);
  pause();
}

async function main(): Promise<void> {
  const config = await loadConfig();

  while (true) {
    console.clear();
    printBanner(config);
    const option = ask("  Selecciona una opción: ");

    switch (option) {
      case "1":
        await weatherDefault(config);
        break;
      case "2":
        await weatherAll(config);
        break;
      case "3":
        await addCity(config);
        break;
      case "4":
        await removeCity(config);
        break;
      case "5":
        await setDefault(config);
        break;
      case "8":
        await settings(config);
        break;
      case "9":
        console.log("\n  ¡Hasta luego!\n");
        process.exit(0);
      default:
        console.log("\n  Opción inválida.");
        pause();
        break;
    }
  }
}

main();