jest.mock("@react-native-async-storage/async-storage", () =>
  require("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);

import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  checkPickedFile,
  loadOwn,
  MAX_FILE_BYTES,
  OWN_STORAGE_KEY,
  parseStoredOwn,
  saveOwn,
  titleFromFileName,
} from "./ownMeditations";

describe("checkPickedFile", () => {
  it("accepts audio files", () => {
    expect(checkPickedFile({ name: "sleep.mp3", mimeType: "audio/mpeg", size: 5_000_000 })).toBeNull();
    expect(checkPickedFile({ name: "Body Scan.M4A" })).toBeNull();
  });

  it("rejects files that aren't audio", () => {
    expect(checkPickedFile({ name: "notes.pdf", mimeType: "application/pdf" })).toMatch(/isn't audio/);
    expect(checkPickedFile({ name: "photo.jpg" })).toMatch(/isn't audio/);
    expect(checkPickedFile({ name: "no-extension" })).toMatch(/isn't audio/);
  });

  it("rejects files over the size limit", () => {
    expect(checkPickedFile({ name: "long.wav", mimeType: "audio/wav", size: MAX_FILE_BYTES + 1 })).toMatch(/too big/);
  });
});

describe("titleFromFileName", () => {
  it("makes a readable title", () => {
    expect(titleFromFileName("deep_sleep-body-scan.mp3")).toBe("deep sleep body scan");
    expect(titleFromFileName("Calm.m4a")).toBe("Calm");
  });

  it("falls back when the name is empty", () => {
    expect(titleFromFileName("___.mp3")).toBe("My meditation");
  });
});

describe("parseStoredOwn", () => {
  const good = { kind: "file" as const, id: "own-1", title: "Calm", fileUri: "file:///calm.mp3" };
  const link = {
    kind: "link" as const,
    id: "link-1",
    title: "Sleep video",
    url: "https://www.youtube.com/watch?v=WnUlGlUGV7E",
  };

  it("keeps valid entries and drops broken ones", () => {
    const raw = JSON.stringify([good, { id: "x" }, null, { ...good, fileUri: "" }]);
    expect(parseStoredOwn(raw)).toEqual([good]);
  });

  it("keeps saved YouTube links and drops broken ones", () => {
    const raw = JSON.stringify([
      link,
      { ...link, url: "" },
      { ...link, url: "javascript:alert(1)" },
      { ...link, kind: "other" },
    ]);
    expect(parseStoredOwn(raw)).toEqual([link]);
  });

  it("reads files saved before links existed (no kind)", () => {
    const { kind, ...legacy } = good;
    expect(parseStoredOwn(JSON.stringify([legacy]))).toEqual([good]);
  });

  it("returns an empty list for nothing saved or corrupt data", () => {
    expect(parseStoredOwn(null)).toEqual([]);
    expect(parseStoredOwn("not json")).toEqual([]);
    expect(parseStoredOwn('{"not":"a list"}')).toEqual([]);
  });

  it("round-trips through storage", async () => {
    await AsyncStorage.clear();
    await saveOwn([good, link]);
    expect(await loadOwn()).toEqual([good, link]);
    expect(await AsyncStorage.getItem(OWN_STORAGE_KEY)).not.toBeNull();
  });
});
