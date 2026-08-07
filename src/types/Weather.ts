export type Unit = "C" | "F";

export interface WeatherResult {
  city: string;
  country: string;
  temperature: number;
  unit: Unit;
}