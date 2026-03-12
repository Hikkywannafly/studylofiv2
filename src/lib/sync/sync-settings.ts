"use client";

// Re-export from centralized API layer.
export type { AppSettings } from "@/lib/api/settings";
export {
  fetchSettings as fetchSettingsFromDb,
  upsertSettings as upsertSettingsToDb,
} from "@/lib/api/settings";
