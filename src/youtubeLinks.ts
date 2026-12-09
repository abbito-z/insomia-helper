/** A YouTube link the user pasted, cleaned up into one standard form. */
export type YouTubeLink = {
  kind: "video" | "playlist";
  url: string;
};

const YOUTUBE_HOSTS = ["youtube.com", "www.youtube.com", "m.youtube.com", "music.youtube.com"];
const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;
const PLAYLIST_ID = /^[A-Za-z0-9_-]{10,64}$/;

const videoUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;
const playlistUrl = (id: string) => `https://www.youtube.com/playlist?list=${id}`;

/**
 * Turn whatever the user pasted into a standard YouTube video or playlist
 * link, or null if it isn't one. Accepts watch, youtu.be, shorts, live,
 * embed and playlist links, with or without "https://".
 */
export function parseYouTubeLink(input: string): YouTubeLink | null {
  let text = input.trim();
  if (!text) return null;
  if (!/^https?:\/\//i.test(text)) text = `https://${text}`;

  let url: URL;
  try {
    url = new URL(text);
  } catch {
    return null;
  }
  const host = url.hostname.toLowerCase();
  const parts = url.pathname.split("/").filter(Boolean);

  if (host === "youtu.be") {
    return parts[0] && VIDEO_ID.test(parts[0]) ? { kind: "video", url: videoUrl(parts[0]) } : null;
  }
  if (!YOUTUBE_HOSTS.includes(host)) return null;

  const videoParam = url.searchParams.get("v");
  if (parts[0] === "watch" && videoParam && VIDEO_ID.test(videoParam)) {
    return { kind: "video", url: videoUrl(videoParam) };
  }
  if (["shorts", "live", "embed"].includes(parts[0] ?? "") && parts[1] && VIDEO_ID.test(parts[1])) {
    return { kind: "video", url: videoUrl(parts[1]) };
  }
  const listParam = url.searchParams.get("list");
  if (parts[0] === "playlist" && listParam && PLAYLIST_ID.test(listParam)) {
    return { kind: "playlist", url: playlistUrl(listParam) };
  }
  return null;
}

/** Title to use when YouTube can't be reached and the user left it blank. */
export function fallbackTitle(link: YouTubeLink): string {
  return link.kind === "playlist" ? "My YouTube playlist" : "My YouTube video";
}

/**
 * Ask YouTube for the video or playlist title. Returns null if offline,
 * slow, or the video is private, so the caller can fall back.
 */
export async function fetchYouTubeTitle(link: YouTubeLink, timeoutMs = 5000): Promise<string | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(
      `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(link.url)}`,
      { signal: controller.signal },
    );
    if (!response.ok) return null;
    const data: unknown = await response.json();
    const title = (data as { title?: unknown })?.title;
    return typeof title === "string" && title.trim() ? title.trim() : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
