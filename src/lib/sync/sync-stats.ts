"use client";

// Re-export from centralized API layer.
// The old module-level singleton (`const supabase = createClient()`) has been
// removed — each function now calls `createClient()` fresh, which returns the
// healthy singleton and avoids stale-client bugs after tab idle.
export {
  fetchStats as fetchStatsFromDb,
  pushLocalStats as pushLocalStatsToDb,
  syncDailyStats as syncDailyStatsToDb,
  syncProfileStats as syncProfileToDb,
} from "@/lib/api/stats";
