import { createClient } from "@/supabase-clients/client";

interface SessionPayload {
  mode: "focus" | "shortBreak" | "longBreak";
  durationMinutes: number;
  taskId?: string;
  tagName?: string;
  tagColor?: string;
  startedAt: Date;
  completedAt: Date;
  interrupted: boolean;
}

export async function insertSession(
  userId: string,
  session: SessionPayload,
): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.from("pomodoro_sessions").insert({
    user_id: userId,
    mode: session.mode,
    duration_minutes: session.durationMinutes,
    interrupted: session.interrupted,
    task_id: session.taskId ?? null,
    tag_name: session.tagName ?? null,
    tag_color: session.tagColor ?? null,
    started_at: session.startedAt.toISOString(),
    completed_at: session.completedAt.toISOString(),
  });
  if (error) console.error("Failed to insert session:", error);
}

export async function upsertDailyStats(
  userId: string,
  date: string,
  focusMinutes: number,
  breakMinutes: number,
  tagName?: string,
  tagColor?: string,
): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.rpc("upsert_daily_stats", {
    p_user_id: userId,
    p_date: date,
    p_focus_minutes: focusMinutes,
    p_break_minutes: breakMinutes,
    p_tag_name: tagName ?? null,
    p_tag_color: tagColor ?? null,
    p_completed_tasks: 0,
  });
  if (error) console.error("Failed to upsert daily stats:", error);
}

export async function updateProfileStats(
  userId: string,
  stats: {
    focusMinutes: number;
    xpGained: number;
    newLevel: number;
    currentStreak: number;
    bestStreak: number;
    lastSessionDate: string;
  },
): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.rpc("update_profile_stats", {
    p_user_id: userId,
    p_focus_minutes: stats.focusMinutes,
    p_xp_gained: stats.xpGained,
    p_new_level: stats.newLevel,
    p_current_streak: stats.currentStreak,
    p_best_streak: stats.bestStreak,
    p_last_session_date: stats.lastSessionDate,
  });
  if (error) console.error("Failed to update profile stats:", error);
}
