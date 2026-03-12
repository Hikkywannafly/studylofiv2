import { createClient } from "@/supabase-clients/client";
import type { PomodoroSettingsJson, TablesInsert } from "@/types/supabase";

export interface AppSettings {
  sceneId: string;
  effectId: string;
  isDayMode: boolean;
  pomodoroSettings: PomodoroSettingsJson;
}

export async function fetchSettings(
  userId: string,
): Promise<AppSettings | null> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("user_settings")
    .select("*")
    .eq("user_id", userId)
    .single();

  if (error) {
    if (error.code === "PGRST116") return null;
    console.error("fetchSettings error:", error);
    return null;
  }

  return {
    sceneId: data.scene_id,
    effectId: data.effect_id,
    isDayMode: data.is_day_mode,
    pomodoroSettings: data.pomodoro_settings as PomodoroSettingsJson,
  };
}

export async function upsertSettings(
  userId: string,
  settings: AppSettings,
): Promise<void> {
  const supabase = createClient();
  const row: TablesInsert<"user_settings"> = {
    user_id: userId,
    scene_id: settings.sceneId,
    effect_id: settings.effectId,
    is_day_mode: settings.isDayMode,
    pomodoro_settings: settings.pomodoroSettings,
  };

  const { error } = await supabase
    .from("user_settings")
    .upsert(row, { onConflict: "user_id" });
  if (error) console.error("upsertSettings error:", error);
}
