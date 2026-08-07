import type { Unit } from "../types/Weather.ts";

export function formatTemperature(temp: number, unit: Unit): string {
  return `${temp}°${unit}`;
}

export function formatCityName(name: string, country: string): string {
  return `${name}, ${country}`;
}