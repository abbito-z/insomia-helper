import AsyncStorage from "@react-native-async-storage/async-storage";

/** An audio file the user added from their own device. */
export type OwnMeditation = {
  id: string;
  title: string;
  /** Where the app's copy of the file lives on this device. */
  fileUri: string;
};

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

/** Read the saved list, keeping only well-formed entries. */
export function parseStoredOwn(raw: string | null): OwnMeditation[] {
  if (raw === null) return [];
  try {
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value)) return [];
    return value.filter(
      (e): e is OwnMeditation =>
        typeof e === "object" &&
        e !== null &&
        typeof e.id === "string" &&
        typeof e.title === "string" &&
        typeof e.fileUri === "string" &&
        e.fileUri.length > 0,
    );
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
