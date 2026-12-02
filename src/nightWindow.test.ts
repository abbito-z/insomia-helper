import { isNight, isValidWindow, parseTime } from "./nightWindow";

const at = (h: number, m = 0) => new Date(2026, 11, 2, h, m);
const overnight = { start: "23:00", end: "05:00" };
const sameDay = { start: "01:00", end: "04:00" };

describe("parseTime", () => {
  it("parses valid times", () => {
    expect(parseTime("00:00")).toBe(0);
    expect(parseTime("5:30")).toBe(330);
    expect(parseTime("23:59")).toBe(1439);
  });
  it("rejects invalid times", () => {
    for (const bad of ["", "24:00", "12:60", "abc", "12", "12:5"]) {
      expect(parseTime(bad)).toBeNull();
    }
  });
});

describe("isValidWindow", () => {
  it("accepts different valid times", () => {
    expect(isValidWindow(overnight)).toBe(true);
  });
  it("rejects equal or unparsable times", () => {
    expect(isValidWindow({ start: "22:00", end: "22:00" })).toBe(false);
    expect(isValidWindow({ start: "nope", end: "05:00" })).toBe(false);
  });
});

describe("isNight with a window that crosses midnight", () => {
  it("is night late in the evening and early in the morning", () => {
    expect(isNight(at(23, 30), overnight)).toBe(true);
    expect(isNight(at(0, 0), overnight)).toBe(true);
    expect(isNight(at(3, 15), overnight)).toBe(true);
  });
  it("is not night during the day", () => {
    expect(isNight(at(12), overnight)).toBe(false);
    expect(isNight(at(22, 59), overnight)).toBe(false);
  });
  it("includes the start and excludes the end", () => {
    expect(isNight(at(23, 0), overnight)).toBe(true);
    expect(isNight(at(5, 0), overnight)).toBe(false);
    expect(isNight(at(4, 59), overnight)).toBe(true);
  });
});

describe("isNight with a window inside one day", () => {
  it("is night only between start and end", () => {
    expect(isNight(at(2), sameDay)).toBe(true);
    expect(isNight(at(0, 59), sameDay)).toBe(false);
    expect(isNight(at(1, 0), sameDay)).toBe(true);
    expect(isNight(at(4, 0), sameDay)).toBe(false);
  });
});

describe("isNight uses only the user's window", () => {
  it("follows a different user-chosen window", () => {
    const custom = { start: "20:00", end: "22:00" };
    expect(isNight(at(21), custom)).toBe(true);
    expect(isNight(at(23, 30), custom)).toBe(false);
  });
  it("is never night for an invalid window", () => {
    expect(isNight(at(2), { start: "x", end: "y" })).toBe(false);
    expect(isNight(at(2), { start: "02:00", end: "02:00" })).toBe(false);
  });
});
