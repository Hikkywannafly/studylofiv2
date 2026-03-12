"use client";

// Re-export from centralized API layer.
export {
  fetchMusicHistory as fetchMusicHistoryFromDb,
  pushMusicHistory as pushMusicHistoryToDb,
} from "@/lib/api/music-history";
