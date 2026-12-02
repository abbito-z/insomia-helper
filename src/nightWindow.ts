/** A night window chosen by the user, as 24-hour "HH:MM" strings. */
export type NightWindow = {
  start: string;
  end: string;
};

const TIME_PATTERN = /^([01]?\d|2[0-3]):([0-5]\d)$/;

/** Parse "HH:MM" into minutes since midnight, or null if invalid. */
export function parseTime(value: string): number | null {
  const match = TIME_PATTERN.exec(value.trim());
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

/** A window is valid when both times parse and they are not the same time. */
export function isValidWindow(window: NightWindow): boolean {
  const start = parseTime(window.start);
  const end = parseTime(window.end);
  return start !== null && end !== null && start !== end;
}

/**
 * True when `now` falls inside the user's night window.
 * The window includes its start and excludes its end, and may cross
 * midnight (for example 23:00 to 05:00). Invalid windows are never "night".
 */
export function isNight(now: Date, window: NightWindow): boolean {
  if (!isValidWindow(window)) return false;
  const start = parseTime(window.start) as number;
  const end = parseTime(window.end) as number;
  const current = now.getHours() * 60 + now.getMinutes();
  if (start < end) return current >= start && current < end;
  return current >= start || current < end;
}
