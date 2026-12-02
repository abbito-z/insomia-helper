jest.mock("@react-native-async-storage/async-storage", () =>
  require("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);

import AsyncStorage from "@react-native-async-storage/async-storage";
import { loadWindow, parseStoredWindow, saveWindow, STORAGE_KEY } from "./settingsStore";

describe("parseStoredWindow", () => {
  it("treats nothing saved as first launch, not corrupt", () => {
    expect(parseStoredWindow(null)).toEqual({ window: null, corrupt: false });
  });

  it("accepts a valid saved window", () => {
    expect(parseStoredWindow('{"start":"23:00","end":"05:00"}')).toEqual({
      window: { start: "23:00", end: "05:00" },
      corrupt: false,
    });
  });

  it("rejects broken or invalid values", () => {
    const bad = [
      "not json",
      "[]",
      "null",
      '{"start":"25:00","end":"05:00"}',
      '{"start":"01:00","end":"01:00"}',
      '{"start":1}',
    ];
    for (const raw of bad) {
      expect(parseStoredWindow(raw)).toEqual({ window: null, corrupt: true });
    }
  });
});

describe("saveWindow and loadWindow", () => {
  beforeEach(() => AsyncStorage.clear());

  it("round-trips the user's window", async () => {
    await saveWindow({ start: "22:30", end: "06:15" });
    expect(await loadWindow()).toEqual({ window: { start: "22:30", end: "06:15" }, corrupt: false });
  });

  it("refuses to save an invalid window", async () => {
    await expect(saveWindow({ start: "nope", end: "05:00" })).rejects.toThrow();
    expect(await AsyncStorage.getItem(STORAGE_KEY)).toBeNull();
  });
});
