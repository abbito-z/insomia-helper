import { fallbackTitle, fetchYouTubeTitle, parseYouTubeLink } from "./youtubeLinks";

const ID = "WnUlGlUGV7E";
const VIDEO = { kind: "video", url: `https://www.youtube.com/watch?v=${ID}` };
const LIST = "PLwRp13WDIrMMSoSR-6AUW88j-QmdPKaop";

describe("parseYouTubeLink", () => {
  it("accepts the common video link shapes", () => {
    for (const input of [
      `https://www.youtube.com/watch?v=${ID}`,
      `https://youtube.com/watch?v=${ID}&t=42s`,
      `https://m.youtube.com/watch?v=${ID}`,
      `youtube.com/watch?v=${ID}`,
      `  https://youtu.be/${ID}?si=abc  `,
      `https://www.youtube.com/shorts/${ID}`,
      `https://www.youtube.com/live/${ID}`,
      `https://www.youtube.com/embed/${ID}`,
      `https://www.youtube.com/watch?v=${ID}&list=${LIST}`,
    ]) {
      expect(parseYouTubeLink(input)).toEqual(VIDEO);
    }
  });

  it("accepts playlist links", () => {
    expect(parseYouTubeLink(`https://www.youtube.com/playlist?list=${LIST}`)).toEqual({
      kind: "playlist",
      url: `https://www.youtube.com/playlist?list=${LIST}`,
    });
  });

  it("rejects anything that isn't a YouTube video or playlist", () => {
    for (const input of [
      "",
      "hello",
      "https://vimeo.com/123456",
      `https://notyoutube.com/watch?v=${ID}`,
      `https://youtube.com.evil.example/watch?v=${ID}`,
      "https://www.youtube.com/watch?v=short",
      "https://www.youtube.com/@jasonstephensonmeditation",
      "https://youtu.be/",
      "javascript:alert(1)",
    ]) {
      expect(parseYouTubeLink(input)).toBeNull();
    }
  });
});

describe("fallbackTitle", () => {
  it("names the kind of link", () => {
    expect(fallbackTitle({ kind: "video", url: "" })).toBe("My YouTube video");
    expect(fallbackTitle({ kind: "playlist", url: "" })).toBe("My YouTube playlist");
  });
});

describe("fetchYouTubeTitle", () => {
  const realFetch = globalThis.fetch;
  afterEach(() => {
    globalThis.fetch = realFetch;
  });

  it("returns the title YouTube reports", async () => {
    globalThis.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => ({ title: " Calm sleep " }) });
    expect(await fetchYouTubeTitle(VIDEO as never)).toBe("Calm sleep");
  });

  it("returns null when YouTube can't be reached or refuses", async () => {
    globalThis.fetch = jest.fn().mockRejectedValue(new Error("offline"));
    expect(await fetchYouTubeTitle(VIDEO as never)).toBeNull();
    globalThis.fetch = jest.fn().mockResolvedValue({ ok: false, json: async () => ({}) });
    expect(await fetchYouTubeTitle(VIDEO as never)).toBeNull();
  });
});
