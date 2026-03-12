// Scene Types
export interface SoundHotspot {
  id: string;
  soundId: string; // Reference to AMBIENT_SOUNDS
  label: string; // Display name (e.g., "Ocean", "Fireplace")
  position: {
    left: string; // CSS percentage (e.g., "75%")
    top: string; // CSS percentage (e.g., "60%")
  };
  defaultVolume?: number; // 0-100, default 50

  // Visual effect configuration
  visualEffect?: {
    type: "video_overlay" | "filter" | "none";
    videoUrl?: string; // Alternative video to overlay/replace
    filter?: string; // CSS filter (e.g., "brightness(0.6)")
  };

  // UI customization
  icon?: string;
  color?: string; // Accent color for active state (e.g., "#f59e0b")
}

/** One place option in a Change Place hotspot */
export interface ScenePlaceVariant {
  label: string;
  dayVideoUrl: string;
  nightVideoUrl: string;
  /** Per-place sound hotspots — overrides the parent SceneVariant hotspots when active */
  hotspots?: SoundHotspot[];
}

/** Hotspot that cycles through video sub-variants (e.g., City ↔ Countryside) */
export interface ChangePlaceHotspot {
  id: string;
  label: string;
  position: { left: string; top: string };
  color?: string;
  places: ScenePlaceVariant[];
}

export interface SceneVariant {
  videoUrl: string;
  hotspots?: SoundHotspot[];
  /** Center position for the radial hotspot group button */
  groupPosition?: { left: string; top: string };
}

export interface Scene {
  id: string;
  name: string;
  category: string;
  variants: {
    day: SceneVariant;
    night: SceneVariant;
  };
  thumbnail: string;
  hasDayNight: boolean;
  /** Optional place variants — enables a "Change Place" hotspot to cycle videos */
  changePlaceHotspot?: ChangePlaceHotspot;
}

// Ambient Sound Types
export interface AmbientSound {
  id: string;
  name: string;
  category: "noise" | "nature" | "urban" | "indoor" | "weather" | "other";
  audioUrl: string;
  icon?: string;
}
// Effect Types
export type EffectType =
  | "none"
  | "rain"
  | "heavy-rain"
  | "snow"
  | "leaves"
  | "cherry-blossom"
  | "fireflies"
  | "cloud-shadows";

export interface BackgroundEffect {
  id: EffectType;
  name: string;
  icon?: string;
}
