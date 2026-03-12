// Animation Durations (ms)
export const ANIMATION = {
  SCENE_TRANSITION_DURATION: 1500,
  WEATHER_FADE_DELAY: 50,
  HOTSPOT_PULSE_DURATION: 2000,
  HOTSPOT_CLICK_DURATION: 200,
  HOTSPOT_RIPPLE_DURATION: 400,
  POPOVER_TRANSITION: 200,
} as const;

// Sound Hotspot UI
export const HOTSPOT = {
  CIRCLE_SIZE: 26,
  DOT_SIZE: 10,
  BORDER_WIDTH: 3.5,
  BORDER_COLOR: "rgba(255, 255, 255, 0.6)",
  SHADOW_BLUR: 20,
  SHADOW_OPACITY: 0.3,
} as const;

export const POPOVER = {
  ARROW_SIZE: 6,
  BACKGROUND_COLOR: "rgba(0, 0, 0, 0.85)",
} as const;

export const MODAL = {
  BACKDROP_COLOR: "rgba(0, 0, 0, 0.6)",
  BACKGROUND_COLOR: "rgba(0, 0, 0, 0.9)",
  MAX_HEIGHT: "90vh",
  BORDER_RADIUS: 16,
  Z_INDEX: 50,
} as const;

// Local Storage Keys
export const SCENE_STORAGE_KEYS = {
  CURRENT_SCENE: "studylofi-current-scene",
  IS_DAY_MODE: "studylofi_is_day_mode",
} as const;
