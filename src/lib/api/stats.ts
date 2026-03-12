import type { DailyStats, UserStats } from "@/features/stats/types";
import { createClient } from "@/supabase-clients/client";

export interface RemoteStats {
  xp: number;
  level: number;
  currentStreak: number;
  bestStreak: number;
  totalFocusTime: number;
  totalSessions: number;
  lastSessionDate: string;
  dailyStats: DailyStats[];
}

export async function fetchStats(userId: string): Promise<RemoteStats | null> {
  const supabase = createClient();
  const [profileResult, dailyResult] = await Promise.all([
    supabase
      .from("profiles")
      .select(
        "xp, level, current_streak, best_streak, total_focus_minutes, total_sessions, last_session_date",
      )
      .eq("id", userId)
      .single(),
    supabase
      .from("daily_stats")
      .select("*")
      .eq("user_id", userId)
      .order("date", { ascending: false })
      .limit(90),
  ]);

  if (profileResult.error) {
    console.error("fetchStats profile error:", profileResult.error);
    return null;
  }

  const p = profileResult.data;
  const dailyStats: DailyStats[] = (dailyResult.data ?? []).map((row) => ({
    date: row.date,
    totalSessions: row.total_sessions,
    totalFocusMinutes: row.total_focus_minutes,
    totalBreakMinutes: row.total_break_minutes,
    completedTasks: row.completed_tasks ?? 0,
    tagBreakdown: Array.isArray(row.tag_breakdown)
      ? row.tag_breakdown.map((t) => ({
          tagName: String((t as { tag_name?: unknown }).tag_name ?? ""),
          tagColor: String(
            (t as { tag_color?: unknown }).tag_color ?? "#94a3b8",
          ),
          focusMinutes: Number(
            (t as { focus_minutes?: unknown }).focus_minutes ?? 0,
          ),
        }))
      : [],
  }));

  return {
    xp: p.xp,
    level: p.level,
    currentStreak: p.current_streak,
    bestStreak: p.best_streak,
    totalFocusTime: p.total_focus_minutes,
    totalSessions: p.total_sessions,
    lastSessionDate: p.last_session_date ?? "",
    dailyStats,
  };
}

export async function syncProfileStats(
  userId: string,
  stats: Pick<
    UserStats,
    | "xp"
    | "level"
    | "currentStreak"
    | "bestStreak"
    | "totalFocusTime"
    | "totalSessions"
    | "lastSessionDate"
  >,
): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase
    .from("profiles")
    .update({
      xp: stats.xp,
      level: stats.level,
      current_streak: stats.currentStreak,
      best_streak: stats.bestStreak,
      total_focus_minutes: stats.totalFocusTime,
      total_sessions: stats.totalSessions,
      last_session_date: stats.lastSessionDate || null,
    })
    .eq("id", userId);
  if (error) console.error("[api] syncProfileStats failed:", error);
}

export async function syncDailyStats(
  userId: string,
  day: DailyStats,
): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.from("daily_stats").upsert(
    {
      user_id: userId,
      date: day.date,
      total_sessions: day.totalSessions,
      total_focus_minutes: day.totalFocusMinutes,
      total_break_minutes: day.totalBreakMinutes,
      completed_tasks: day.completedTasks ?? 0,
      tag_breakdown: (day.tagBreakdown ?? []).map((t) => ({
        tag_name: t.tagName,
        tag_color: t.tagColor,
        focus_minutes: t.focusMinutes,
      })),
    },
    { onConflict: "user_id,date" },
  );
  if (error) console.error("[api] syncDailyStats failed:", error);
}

export async function pushLocalStats(
  userId: string,
  local: UserStats,
): Promise<void> {
  const supabase = createClient();

  await supabase
    .from("profiles")
    .update({
      xp: local.xp,
      level: local.level,
      current_streak: local.currentStreak,
      best_streak: local.bestStreak,
      total_focus_minutes: local.totalFocusTime,
      total_sessions: local.totalSessions,
      last_session_date: local.lastSessionDate || null,
    })
    .eq("id", userId);

  for (const day of local.dailyStats) {
    if (day.totalFocusMinutes === 0 && day.totalBreakMinutes === 0) {
      continue;
    }
    await supabase.from("daily_stats").upsert(
      {
        user_id: userId,
        date: day.date,
        total_sessions: day.totalSessions,
        total_focus_minutes: day.totalFocusMinutes,
        total_break_minutes: day.totalBreakMinutes,
        completed_tasks: day.completedTasks ?? 0,
        tag_breakdown: (day.tagBreakdown ?? []).map((t) => ({
          tag_name: t.tagName,
          tag_color: t.tagColor,
          focus_minutes: t.focusMinutes,
        })),
      },
      { onConflict: "user_id,date" },
    );
  }
}
