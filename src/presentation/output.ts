import type { Unit } from "../types/Weather.ts";
import { BANNER_LINE, MENU_ENTRIES, MENU_TITLE } from "../utils/constants.ts";

export function printBanner(citiesCount: number, unit: Unit): void {
  console.log(`\n${BANNER_LINE}`);
  console.log(`         ${MENU_TITLE}`);
  console.log(BANNER_LINE);
  for (const entry of MENU_ENTRIES) {
    console.log(entry.label(citiesCount, unit));
  }
  console.log(BANNER_LINE);
}

export function printWeather(name: string, country: string, temperature: number, unit: Unit): void {
  console.log(`\n  La temperatura en ${name}, ${country} es ${temperature}°${unit}.`);
}

export function printCityNotFound(city: string): void {
  console.log(`\n  No se encontró la ciudad "${city}".`);
}

export function printWeatherError(name: string, country: string): void {
  console.log(`\n  No se pudo obtener la temperatura para ${name}, ${country}.`);
}

export function printNoDefaultCity(): void {
  console.log("\n  No hay ciudad default establecida. Usá la opción 5.");
}

export function printNoCities(hintOption: string): void {
  console.log(`\n  No hay ciudades registradas. Usá la opción ${hintOption} para agregar.`);
}

export function printNoCitiesToRemove(): void {
  console.log("\n  No hay ciudades para eliminar.");
}

export function printCityAdded(name: string, country: string): void {
  console.log(`\n  Ciudad "${name}, ${country}" agregada correctamente.`);
}

export function printCityAlreadyRegistered(name: string): void {
  console.log(`\n  La ciudad "${name}" ya está registrada.`);
}

export function printNoNameEntered(): void {
  console.log("  No se ingresó ningún nombre.");
}

export function printInvalidOption(): void {
  console.log("  Opción inválida.");
}

export function printCityRemoved(name: string): void {
  console.log(`\n  Ciudad "${name}" eliminada.`);
}

export function printCouldNotRemove(): void {
  console.log("  No se pudo eliminar la ciudad.");
}

export function printDefaultSetTo(name: string): void {
  console.log(`\n  Ciudad default establecida en "${name}".`);
}

export function printCouldNotSetDefault(): void {
  console.log("  No se pudo establecer la ciudad default.");
}

export function printDefaultOptionsHeader(): void {
  console.log("\n  Opciones para ciudad default:");
  console.log("    0. Ingresar una nueva ciudad");
}

export function printCitiesNumbered(cities: string[], startIndex: number = 1): void {
  cities.forEach((city, i) => console.log(`    ${i + startIndex}. ${city}`));
}

export function printRegisteredCitiesHeader(): void {
  console.log("\n  Ciudades registradas:");
}

export function printUnitCurrent(unit: Unit): void {
  console.log(`\n  Unidad actual: °${unit}`);
}

export function printUnitInvalid(): void {
  console.log("  Opción inválida. Debe ser C o F.");
}

export function printUnitChanged(unit: Unit): void {
  console.log(`\n  Unidad cambiada a °${unit}.`);
}

export function printGoodbye(): void {
  console.log("\n  ¡Hasta luego!\n");
}

export function printInvalidMenuOption(): void {
  console.log("\n  Opción inválida.");
}