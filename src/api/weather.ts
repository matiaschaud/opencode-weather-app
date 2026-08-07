import type { Unit } from "../types/Weather.ts";

export async function getTemperature(
  lat: number,
  lon: number,
  unit: Unit,
): Promise<number | null> {
  const tempUnit = unit === "F" ? "fahrenheit" : "celsius";
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m&temperature_unit=${tempUnit}`;
  const res = await fetch(url);
  if (!res.ok) return null;
  const data = await res.json() as { current?: { temperature_2m?: number } };
  const temp = data.current?.temperature_2m;
  return typeof temp === "number" ? temp : null;
}