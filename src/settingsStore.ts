import AsyncStorage from "@react-native-async-storage/async-storage";
import { isValidWindow, type NightWindow } from "./nightWindow";

export const STORAGE_KEY = "insomia-helper/night-window";

export type StoredWindow = {
  /** The saved window, or null if none is saved or it can't be used. */
  window: NightWindow | null;
  /** True when something was saved but it is broken or invalid. */
  corrupt: boolean;
};

/** Turn the raw stored string into a window, rejecting anything invalid. */
export function parseStoredWindow(raw: string | null): StoredWindow {
  if (raw === null) return { window: null, corrupt: false };
  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value === "object" && value !== null) {
      const { start, end } = value as Record<string, unknown>;
      if (typeof start === "string" && typeof end === "string") {
        const window = { start, end };
        if (isValidWindow(window)) return { window, corrupt: false };
      }
    }
  } catch {
    // Not JSON: fall through and report it as corrupt.
  }
  return { window: null, corrupt: true };
}

export async function loadWindow(): Promise<StoredWindow> {
  try {
    return parseStoredWindow(await AsyncStorage.getItem(STORAGE_KEY));
  } catch {
    return { window: null, corrupt: true };
  }
}

export async function saveWindow(window: NightWindow): Promise<void> {
  if (!isValidWindow(window)) throw new Error("Invalid night window");
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(window));
}
