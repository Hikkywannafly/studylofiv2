import type { NotificationSoundId } from "./constants";

// Tag for session tracking
export interface SessionTag {
  name: string;
  color: string;
}

// Timer Types
export type TimerMode = "focus" | "shortBreak" | "longBreak" | "clock";
export type TimerState = "idle" | "running" | "paused";
export type ClockFormat = "12h" | "24h";
export type ClockTimerMode = "none" | "stopwatch" | "countdown";
export type TimerBackground = "none" | "subtle" | "strong";
export type TimerScale = "sm" | "md" | "lg" | "xl";

export interface ClockSettings {
  format: ClockFormat;
  showClockTime: boolean; // show/hide the current time display
  showSeconds: boolean;
  showDate: boolean;
  timerMode: ClockTimerMode;
  countdownDuration: number; // in seconds
}

export interface PomodoroSettings {
  focusDuration: number; // minutes
  shortBreakDuration: number;
  longBreakDuration: number;
  longBreakInterval: number; // after X pomodoros
  autoStartBreaks: boolean;
  autoStartPomodoros: boolean;
  autoStartDelay: number; // seconds countdown before auto-starting (0 = immediate)
  notificationSound: NotificationSoundId;
  volume: number;
  clockSettings: ClockSettings;
  timerBackground: TimerBackground;
  timerScale: TimerScale;
}

export const DEFAULT_SETTINGS: PomodoroSettings = {
  focusDuration: 25,
  shortBreakDuration: 5,
  longBreakDuration: 15,
  longBreakInterval: 4,
  autoStartBreaks: true,
  autoStartPomodoros: true,
  autoStartDelay: 3,
  notificationSound: "bowl",
  volume: 50,
  clockSettings: {
    format: "12h",
    showClockTime: true,
    showSeconds: true,
    showDate: false,
    timerMode: "none",
    countdownDuration: 300, // 5 minutes default
  },
  timerBackground: "none",
  timerScale: "xl",
};

// Component Props Types
export interface TimerDisplayBaseProps {
  mode: TimerMode;
  minutes: number;
  seconds: number;
  isFlipping: boolean;
}

export interface TimerControlsProps {
  isClockMode: boolean;
  timerState: TimerState;
  isModified: boolean;
  clockTimerMode: ClockTimerMode;
  clockTimerRunning: boolean;
  onToggleClock: () => void;
  onTogglePlay: () => void;
  onReset: () => void;
  onOpenSettings: () => void;
  onOpenClockSettings: () => void;
  onSetClockTimerMode: (mode: ClockTimerMode) => void;
  onToggleClockTimer: () => void;
  onResetClockTimer: () => void;
  onPlayClick?: () => void;
}

export interface ModeSelectorProps {
  currentMode: TimerMode;
  onModeChange: (mode: TimerMode) => void;
}
