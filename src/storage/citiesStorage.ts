import { mkdir, writeFile } from "node:fs/promises";
import { CITIES_PATH, CONFIG_DIR, DEFAULT_CITIES } from "../utils/constants.ts";

export async function loadCities(): Promise<string[]> {
  const file = Bun.file(CITIES_PATH);
  if (!(await file.exists())) return [...DEFAULT_CITIES];
  try {
    const data = await file.json();
    if (!Array.isArray(data)) return [...DEFAULT_CITIES];
    return data.filter((c: unknown) => typeof c === "string");
  } catch {
    return [...DEFAULT_CITIES];
  }
}

export async function saveCities(cities: string[]): Promise<void> {
  await mkdir(CONFIG_DIR, { recursive: true });
  await writeFile(CITIES_PATH, JSON.stringify(cities, null, 2));
}