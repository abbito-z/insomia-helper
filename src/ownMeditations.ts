import AsyncStorage from "@react-native-async-storage/async-storage";

/** An audio file the user added from their own device. */
export type OwnFile = {
  kind: "file";
  id: string;
  title: string;
  /** Where the app's copy of the file lives on this device. */
  fileUri: string;
};

/** A YouTube video or playlist link the user added. */
export type OwnLink = {
  kind: "link";
  id: string;
  title: string;
  url: string;
};

export type OwnMeditation = OwnFile | OwnLink;

/** What the file picker tells us about the chosen file. */
export type PickedFile = {
  name: string;
  size?: number;
  mimeType?: string;
};

export const OWN_STORAGE_KEY = "insomia-helper/own-meditations";
export const MAX_FILE_BYTES = 100 * 1024 * 1024; // 100 MB
const AUDIO_EXTENSIONS = ["mp3", "m4a", "aac", "wav", "ogg", "oga", "flac", "opus"];

function extensionOf(name: string): string {
  const dot = name.lastIndexOf(".");
  return dot === -1 ? "" : name.slice(dot + 1).toLowerCase();
}

/** Why a picked file can't be added, or null when it is fine. */
export function checkPickedFile(file: PickedFile): string | null {
  const isAudio = file.mimeType
    ? file.mimeType.toLowerCase().startsWith("audio/")
    : AUDIO_EXTENSIONS.includes(extensionOf(file.name));
  if (!isAudio) return "That file isn't audio. Pick an MP3, M4A, WAV or similar file.";
  if (file.size !== undefined && file.size > MAX_FILE_BYTES) {
    return "That file is too big. Pick one under 100 MB.";
  }
  return null;
}

/** "deep_sleep-body-scan.mp3" becomes "deep sleep body scan". */
export function titleFromFileName(name: string): string {
  const dot = name.lastIndexOf(".");
  const base = dot > 0 ? name.slice(0, dot) : name;
  const title = base.replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim();
  return title || "My meditation";
}

const nonEmpty = (v: unknown): v is string => typeof v === "string" && v.length > 0;

/**
 * Turn one saved entry back into a meditation, or null if it is broken.
 * Entries saved before links existed have no "kind" and are files.
 */
function toOwnMeditation(entry: unknown): OwnMeditation | null {
  if (typeof entry !== "object" || entry === null) return null;
  const e = entry as Record<string, unknown>;
  if (!nonEmpty(e.id) || typeof e.title !== "string") return null;
  if ((e.kind === "file" || e.kind === undefined) && nonEmpty(e.fileUri)) {
    return { kind: "file", id: e.id, title: e.title, fileUri: e.fileUri };
  }
  if (e.kind === "link" && nonEmpty(e.url) && /^https:\/\//.test(e.url)) {
    return { kind: "link", id: e.id, title: e.title, url: e.url };
  }
  return null;
}

/** Read the saved list, keeping only well-formed entries. */
export function parseStoredOwn(raw: string | null): OwnMeditation[] {
  if (raw === null) return [];
  try {
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value)) return [];
    return value.map(toOwnMeditation).filter((m): m is OwnMeditation => m !== null);
  } catch {
    return [];
  }
}

export async function loadOwn(): Promise<OwnMeditation[]> {
  try {
    return parseStoredOwn(await AsyncStorage.getItem(OWN_STORAGE_KEY));
  } catch {
    return [];
  }
}

export async function saveOwn(list: OwnMeditation[]): Promise<void> {
  await AsyncStorage.setItem(OWN_STORAGE_KEY, JSON.stringify(list));
}
