import * as DocumentPicker from "expo-document-picker";
import { Directory, File, Paths } from "expo-file-system";
import { Platform } from "react-native";
import { checkPickedFile, titleFromFileName, type OwnFile } from "./ownMeditations";

export type AddResult =
  | { status: "added"; meditation: OwnFile }
  | { status: "canceled" }
  | { status: "error"; message: string };

/** On the web the file only lasts until the page is reloaded. */
export const KEEPS_FILES = Platform.OS !== "web";

/**
 * Let the user pick an audio file from their device. On a phone the app keeps
 * its own copy, so it still plays if the original is moved or deleted.
 * Nothing leaves the device.
 */
export async function pickOwnAudio(): Promise<AddResult> {
  let result: DocumentPicker.DocumentPickerResult;
  try {
    result = await DocumentPicker.getDocumentAsync({ type: "audio/*", copyToCacheDirectory: true });
  } catch {
    return { status: "error", message: "Couldn't open the file picker." };
  }
  if (result.canceled || result.assets.length === 0) return { status: "canceled" };

  const asset = result.assets[0];
  const problem = checkPickedFile(asset);
  if (problem) return { status: "error", message: problem };

  const id = `own-${Date.now()}`;
  const title = titleFromFileName(asset.name);
  if (!KEEPS_FILES) return { status: "added", meditation: { kind: "file", id, title, fileUri: asset.uri } };

  try {
    const folder = new Directory(Paths.document, "meditations");
    folder.create({ intermediates: true, idempotent: true });
    const extension = asset.name.includes(".") ? asset.name.slice(asset.name.lastIndexOf(".")) : "";
    const copy = new File(folder, `${id}${extension}`);
    await new File(asset.uri).copy(copy);
    return { status: "added", meditation: { kind: "file", id, title, fileUri: copy.uri } };
  } catch {
    return { status: "error", message: "Couldn't save that file on this device." };
  }
}

/** Delete the app's copy of a file. Missing files are ignored. */
export function deleteOwnAudio(meditation: OwnFile): void {
  if (!KEEPS_FILES) return;
  try {
    const file = new File(meditation.fileUri);
    if (file.exists) file.delete();
  } catch {
    // Already gone: nothing to clean up.
  }
}
