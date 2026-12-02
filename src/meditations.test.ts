import { isMeditation, loadMeditations } from "./meditations";

const good = {
  id: "a",
  title: "Breathing",
  source: "Somewhere",
  description: "Slow breathing.",
  url: "https://example.com/breathing",
};

describe("loadMeditations", () => {
  it("loads the bundled list, all valid", () => {
    const list = loadMeditations();
    expect(list.length).toBeGreaterThanOrEqual(5);
    expect(new Set(list.map((m) => m.id)).size).toBe(list.length);
  });

  it("drops bad entries and keeps good ones", () => {
    const list = loadMeditations([good, { ...good, url: "javascript:alert(1)" }, { title: "no fields" }, null]);
    expect(list).toEqual([good]);
  });

  it("returns an empty list when the data is not a list", () => {
    expect(loadMeditations({ not: "a list" })).toEqual([]);
  });
});

describe("isMeditation", () => {
  it("rejects blank fields", () => {
    expect(isMeditation({ ...good, title: "  " })).toBe(false);
  });
});
