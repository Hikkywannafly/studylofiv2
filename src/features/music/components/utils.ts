import type { EmbedInfo } from "../types";

export function getEmbedInfo(url: string): EmbedInfo | null {
  if (!url) return null;

  // YouTube
  const ytMatch = url.match(
    /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/,
  );
  if (ytMatch?.[2]?.length === 11) {
    return {
      type: "youtube",
      src: `https://www.youtube.com/embed/${ytMatch[2]}?autoplay=1&loop=1&playlist=${ytMatch[2]}`,
    };
  }

  // Spotify
  if (url.includes("open.spotify.com")) {
    let src = url.includes("/embed")
      ? url
      : url.replace("open.spotify.com/", "open.spotify.com/embed/");

    // Add autoplay (no theme param — let Spotify show colorful album art gradient)
    src += src.includes("?") ? "&autoplay=1" : "?autoplay=1";

    return { type: "spotify", src };
  }

  // Apple Music
  if (url.includes("music.apple.com")) {
    const src = url.includes("embed.music.apple.com")
      ? url
      : url.replace("music.apple.com", "embed.music.apple.com");
    return { type: "apple", src };
  }

  return null;
}

export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds)) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function getYouTubeVideoId(url: string): string | null {
  if (!url) return null;
  const match = url.match(
    /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/,
  );
  return match?.[2]?.length === 11 ? match[2] : null;
}

export function getYouTubeThumbnail(videoId: string): string {
  return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
}

export function getSpotifyTrackId(url: string): string | null {
  if (!url) return null;
  const match = url.match(/track\/([a-zA-Z0-9]+)/);
  return match?.[1] || null;
}

export async function fetchMediaMetadata(
  url: string,
  type: "youtube" | "spotify" | "apple",
): Promise<{ title: string; thumbnail?: string } | null> {
  try {
    if (type === "youtube") {
      const videoId = getYouTubeVideoId(url);
      if (!videoId) return null;

      const res = await fetch(
        `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`,
      );
      const data = await res.json();
      return {
        title: data.title || "YouTube Video",
        thumbnail: getYouTubeThumbnail(videoId),
      };
    }

    if (type === "spotify") {
      const res = await fetch(
        `https://open.spotify.com/oembed?url=${encodeURIComponent(url)}`,
      );
      const data = await res.json();
      return {
        title: data.title || "Spotify Track",
        thumbnail: data.thumbnail_url,
      };
    }

    return null;
  } catch {
    return null;
  }
}

export function convertSpotifyUrlToUri(url: string): string | null {
  if (!url) return null;

  // If already a URI, return it
  if (url.startsWith("spotify:")) return url;

  // Extract from URL
  // Format: https://open.spotify.com/track/TRACK_ID or /album/ALBUM_ID or /playlist/PLAYLIST_ID
  const match = url.match(
    /spotify\.com\/(track|album|playlist|episode)\/([a-zA-Z0-9]+)/,
  );
  if (!match) return null;

  const [, type, id] = match;
  return `spotify:${type}:${id}`;
}
