import type {
  LeaderboardEntry,
  LeaderboardTab,
} from "@/features/leaderboard/types";
import { getLocalDateString } from "@/lib/timezone";
import { createClient } from "@/supabase-clients/client";

function mapEntry(r: Record<string, unknown>): LeaderboardEntry {
  return {
    userId: r.user_id as string,
    displayName: r.display_name as string,
    avatarUrl: r.avatar_url as string | null,
    totalMinutes: Number(r.total_minutes ?? 0),
    totalSessions: Number(r.total_sessions ?? 0),
    level: Number(r.level ?? 1),
    streak: Number(r.streak ?? 0),
    rank: Number(r.rank ?? 0),
  };
}

export async function fetchLeaderboard(
  tab: LeaderboardTab,
  userId?: string,
): Promise<LeaderboardEntry[]> {
  const supabase = createClient();
  const today = getLocalDateString();

  let res: { data: unknown; error: unknown } | undefined;

  if (tab === "today") {
    res = await supabase.rpc("get_daily_leaderboard", { p_date: today });
  } else if (tab === "weekly") {
    res = await supabase.rpc("get_weekly_leaderboard", { p_today: today });
  } else if (tab === "allTime") {
    res = await supabase.rpc("get_global_leaderboard");
  } else if (tab === "friends" && userId) {
    res = await supabase.rpc("get_friends_leaderboard", {
      p_user_id: userId,
      p_today: today,
    });
  }

  const data = res?.data as Record<string, unknown>[] | null;
  const error = res?.error;

  if (error || !data) return [];
  return data.map(mapEntry);
}
