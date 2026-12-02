import { startScreen } from "./startScreen";

const at = (h: number, m = 0) => new Date(2026, 11, 2, h, m);
const window = { start: "23:00", end: "05:00" };

describe("startScreen", () => {
  it("asks for a window on first launch", () => {
    expect(startScreen(null, at(2))).toBe("settings");
  });

  it("shows the meditation list inside the window", () => {
    expect(startScreen(window, at(2))).toBe("list");
  });

  it("shows the not-night screen outside the window", () => {
    expect(startScreen(window, at(14))).toBe("notNight");
  });
});
