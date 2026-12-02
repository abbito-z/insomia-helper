import { isNight, type NightWindow } from "./nightWindow";

export type Screen = "settings" | "list" | "notNight";

/** Which screen the app shows first when it is opened or brought back. */
export function startScreen(window: NightWindow | null, now: Date): Screen {
  if (window === null) return "settings";
  return isNight(now, window) ? "list" : "notNight";
}
