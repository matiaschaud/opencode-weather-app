import type { Unit } from "./Weather.ts";

export interface AppState {
  cities: string[];
  defaultCity: string | null;
  unit: Unit;
}

export interface AppContext extends AppState {
  saveCities: () => Promise<void>;
  saveSettings: () => Promise<void>;
}