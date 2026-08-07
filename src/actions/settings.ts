import type { AppContext } from "../types/AppContext.ts";
import type { Unit } from "../types/Weather.ts";
import { ask, pause } from "../presentation/input.ts";
import {
  printInvalidOption,
  printUnitChanged,
  printUnitCurrent,
  printUnitInvalid,
} from "../presentation/output.ts";

export async function settings(ctx: AppContext): Promise<void> {
  printUnitCurrent(ctx.unit);
  const input = ask("  Cambiar a (C/F): ").toUpperCase();
  if (input !== "C" && input !== "F") {
    printUnitInvalid();
    pause();
    return;
  }
  ctx.unit = input as Unit;
  await ctx.saveSettings();
  printUnitChanged(ctx.unit);
  pause();
}