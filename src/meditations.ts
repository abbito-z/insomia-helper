import rawMeditations from "../data/meditations.json";

/** One preselected meditation from data/meditations.json. */
export type Meditation = {
  id: string;
  title: string;
  source: string;
  description: string;
  url: string;
};

const isNonEmptyString = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;

/** True when an entry has every field and an http(s) link. */
export function isMeditation(entry: unknown): entry is Meditation {
  if (typeof entry !== "object" || entry === null) return false;
  const e = entry as Record<string, unknown>;
  return (
    isNonEmptyString(e.id) &&
    isNonEmptyString(e.title) &&
    isNonEmptyString(e.source) &&
    isNonEmptyString(e.description) &&
    isNonEmptyString(e.url) &&
    /^https?:\/\//.test(e.url)
  );
}

/** Keep only valid entries, so one bad entry in the JSON can't crash the app. */
export function loadMeditations(data: unknown = rawMeditations): Meditation[] {
  if (!Array.isArray(data)) return [];
  return data.filter(isMeditation);
}
