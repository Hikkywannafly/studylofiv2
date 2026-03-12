import type { SoundPreset } from "@/features/soundscape/types";
import { createClient } from "@/supabase-clients/client";

export async function fetchPresets(userId: string): Promise<SoundPreset[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("soundscape_presets")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("fetchPresets error:", error);
    return [];
  }

  return (data ?? []).map((row) => ({
    id: row.id,
    name: row.name,
    soundscapes: (row.sound_states as { id: string; volume: number }[]).map(
      (s) => ({ id: s.id, volume: s.volume }),
    ),
  }));
}

export async function upsertPreset(
  preset: SoundPreset,
  userId: string,
): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.from("soundscape_presets").upsert(
    {
      id: preset.id,
      user_id: userId,
      name: preset.name,
      sound_states: preset.soundscapes,
    },
    { onConflict: "id" },
  );
  if (error) console.error("upsertPreset error:", error);
}

export async function deletePreset(presetId: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase
    .from("soundscape_presets")
    .delete()
    .eq("id", presetId);
  if (error) console.error("deletePreset error:", error);
}
