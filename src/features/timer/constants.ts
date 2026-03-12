// Timer Duration Constants
export const TIMER_DURATIONS = {
  FOCUS_MIN: 1,
  FOCUS_MAX: 60,
  FOCUS_DEFAULT: 25,
  SHORT_BREAK_MIN: 1,
  SHORT_BREAK_MAX: 30,
  SHORT_BREAK_DEFAULT: 5,
  LONG_BREAK_MIN: 1,
  LONG_BREAK_MAX: 60,
  LONG_BREAK_DEFAULT: 15,
} as const;

// UI Animation Constants
export const ANIMATION = {
  FLIP_DURATION: 300, // ms - total duration of clock/timer flip animation
  FLIP_HALFWAY: 150, // ms - halfway point to switch mode during flip
  HOVER_TRANSITION: 500, // ms - duration for hover effects
  SCALE_TRANSITION: 300, // ms - duration for scale animations
} as const;

// UI Spacing Constants
export const SPACING = {
  BADGE_OFFSET: "mb-16", // offset for active task badge above timer
  MODE_SELECTOR_OFFSET: "mb-2", // offset for mode selector dots
  CONTROLS_OFFSET: "mt-2", // offset for control buttons below timer
  MODE_LABEL_OFFSET: "mt-2", // offset for mode label below timer
  HOVER_BRIDGE: "h-8", // height of invisible hover bridge
} as const;

// Notification Sounds (properly typed)
export const NOTIFICATION_SOUNDS = [
  { id: "bowl", name: "Bowl" },
  { id: "piano", name: "Piano" },
  { id: "vinyl", name: "Vinyl" },
  { id: "drop", name: "Drop" },
  { id: "chime", name: "Chime" },
  { id: "none", name: "None" },
] as const;

// Type-safe notification sound IDs
export type NotificationSoundId = (typeof NOTIFICATION_SOUNDS)[number]["id"];

// ARIA Labels for Accessibility
export const ARIA_LABELS = {
  TIMER_DISPLAY: "Pomodoro timer display",
  CLOCK_DISPLAY: "Current time display",
  PLAY_BUTTON: "Start timer",
  PAUSE_BUTTON: "Pause timer",
  RESET_BUTTON: "Reset timer to original duration",
  SETTINGS_BUTTON: "Open timer settings",
  CLOCK_SETTINGS_BUTTON: "Open clock display settings",
  CLOCK_TOGGLE: "Toggle between timer and clock mode",
  TIMER_TOGGLE: "Switch back to timer mode",
  MODE_FOCUS: "Switch to focus mode",
  MODE_SHORT_BREAK: "Switch to short break mode",
  MODE_LONG_BREAK: "Switch to long break mode",
  MODE_SELECTOR: "Timer mode selector",
} as const;

// Local Storage Keys
export const TIMER_STORAGE_KEYS = {
  SETTINGS: "studylofi_timer_settings",
} as const;
