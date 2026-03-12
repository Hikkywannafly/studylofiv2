import { createClient } from "@/supabase-clients/client";
import type { MediaPlatform } from "@/types/supabase";

function detectPlatform(url: string): MediaPlatform {
  if (url.includes("youtube.com") || url.includes("youtu.be")) return "youtube";
  if (url.includes("spotify.com")) return "spotify";
  if (url.includes("music.apple.com")) return "apple";
  return "other";
}

export async function pushMusicHistory(
  url: string,
  userId: string,
): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.from("music_history").insert({
    user_id: userId,
    url,
    platform: detectPlatform(url),
    played_at: new Date().toISOString(),
  });
  if (error) console.error("pushMusicHistory error:", error);
}

export async function fetchMusicHistory(userId: string): Promise<string[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("music_history")
    .select("url")
    .eq("user_id", userId)
    .order("played_at", { ascending: false })
    .limit(10);

  if (error) {
    console.error("fetchMusicHistory error:", error);
    return [];
  }

  const seen = new Set<string>();
  return (data ?? [])
    .map((row) => row.url)
    .filter((url) => {
      if (seen.has(url)) return false;
      seen.add(url);
      return true;
    })
    .slice(0, 5);
}
