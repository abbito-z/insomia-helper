/** 75 -> "1:15", 3725 -> "1:02:05". Bad or missing values show as "0:00". */
export function formatTime(seconds: number): string {
  const total = Number.isFinite(seconds) && seconds > 0 ? Math.floor(seconds) : 0;
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const ss = String(s).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
}

/** How far through the audio we are, from 0 to 1. Unknown length counts as 0. */
export function progressOf(currentTime: number, duration: number): number {
  if (!(duration > 0) || !Number.isFinite(currentTime)) return 0;
  return Math.min(Math.max(currentTime / duration, 0), 1);
}

/** Seconds to jump to when the user taps the bar `x` pixels into a `width`-pixel bar. */
export function seekTarget(x: number, width: number, duration: number): number | null {
  if (!(width > 0) || !(duration > 0) || !Number.isFinite(x)) return null;
  return Math.min(Math.max(x / width, 0), 1) * duration;
}

/** Jump forward or back by `delta` seconds, staying inside the audio. */
export function skipBy(currentTime: number, duration: number, delta: number): number | null {
  if (!(duration > 0)) return null;
  const from = Number.isFinite(currentTime) ? currentTime : 0;
  return Math.min(Math.max(from + delta, 0), duration);
}

/**
 * True when the audio has played to the end, so pressing Play should start
 * it over instead of doing nothing.
 */
export function isAtEnd(currentTime: number, duration: number, didJustFinish: boolean): boolean {
  if (didJustFinish) return true;
  return duration > 0 && currentTime >= duration - 0.5;
}
