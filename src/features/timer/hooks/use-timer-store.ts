import { create } from "zustand";
import { persist } from "zustand/middleware";
import { TIMER_STORAGE_KEYS } from "../constants";
import type {
  PomodoroSettings,
  SessionTag,
  TimerMode,
  TimerState,
} from "../types";
import { DEFAULT_SETTINGS } from "../types";

// Snapshot of Pomodoro state saved when entering clock mode
interface PomodoroSnapshot {
  mode: "focus" | "shortBreak" | "longBreak";
  timeLeft: number;
  duration: number;
  timerState: TimerState;
}

interface TimerStore {
  // State
  mode: TimerMode;
  timerState: TimerState;
  timeLeft: number; // seconds
  duration: number; // seconds
  sessionCount: number;
  settings: PomodoroSettings;

  // Session tag (not persisted — resets each session)
  sessionTag: SessionTag | null;
  // User-created standalone tags (persisted)
  customTags: SessionTag[];

  // Pomodoro state saved when entering clock mode (not persisted)
  savedPomodoro: PomodoroSnapshot | null;

  // Clock Timer State
  clockTimerSeconds: number;
  clockTimerRunning: boolean;

  // Actions
  setMode: (mode: TimerMode) => void;
  setTimeLeft: (timeLeft: number) => void;
  addTime: (seconds: number) => void;
  setIsPlaying: (isPlaying: boolean) => void;
  setSessionCount: (count: number) => void;
  updateSettings: (settings: Partial<PomodoroSettings>) => void;
  reset: () => void;
  setSessionTag: (tag: SessionTag | null) => void;
  addCustomTag: (tag: SessionTag) => void;
  removeCustomTag: (name: string) => void;
  reorderCustomTags: (fromIndex: number, toIndex: number) => void;

  // Clock mode toggle — preserves Pomodoro session
  enterClockMode: () => void;
  exitClockMode: () => void;

  // Clock Timer Actions
  startClockTimer: () => void;
  pauseClockTimer: () => void;
  resetClockTimer: () => void;
  tickClockTimer: () => void;
}

export const useTimerStore = create<TimerStore>()(
  persist(
    (set, get) => ({
      // Initial State
      mode: "focus",
      timerState: "idle",
      timeLeft: DEFAULT_SETTINGS.focusDuration * 60,
      duration: DEFAULT_SETTINGS.focusDuration * 60,
      sessionCount: 0,
      settings: DEFAULT_SETTINGS,
      sessionTag: null,
      customTags: [],

      // Saved Pomodoro snapshot (not persisted)
      savedPomodoro: null,

      // Clock Timer State
      clockTimerSeconds: 0,
      clockTimerRunning: false,

      // Actions
      setMode: (mode) => {
        const { settings, mode: currentMode, savedPomodoro } = get();
        let duration: number;

        switch (mode) {
          case "focus":
            duration = settings.focusDuration * 60;
            break;
          case "shortBreak":
            duration = settings.shortBreakDuration * 60;
            break;
          case "longBreak":
            duration = settings.longBreakDuration * 60;
            break;
          case "clock":
            duration = 0; // Clock mode doesn't use timer
            break;
        }

        // In clock mode, advance savedPomodoro instead of exiting clock mode
        if (currentMode === "clock" && savedPomodoro && mode !== "clock") {
          set({
            savedPomodoro: {
              mode: mode as "focus" | "shortBreak" | "longBreak",
              timeLeft: duration,
              duration,
              timerState: "idle",
            },
            timeLeft: duration,
            duration,
            timerState: "idle",
          });
          return;
        }

        set({
          mode,
          timeLeft: duration,
          duration,
          timerState: "idle",
        });
      },

      setTimeLeft: (timeLeft) => set({ timeLeft }),

      addTime: (seconds) =>
        set((state) => ({ timeLeft: state.timeLeft + seconds })),

      setSessionTag: (tag) => set({ sessionTag: tag }),

      addCustomTag: (tag) =>
        set((state) => {
          if (state.customTags.find((t) => t.name === tag.name)) return state;
          return { customTags: [...state.customTags, tag] };
        }),

      removeCustomTag: (name) =>
        set((state) => ({
          customTags: state.customTags.filter((t) => t.name !== name),
          sessionTag: state.sessionTag?.name === name ? null : state.sessionTag,
        })),

      reorderCustomTags: (fromIndex, toIndex) =>
        set((state) => {
          const tags = [...state.customTags];
          const [moved] = tags.splice(fromIndex, 1);
          tags.splice(toIndex, 0, moved);
          return { customTags: tags };
        }),

      setIsPlaying: (isPlaying) =>
        set({ timerState: isPlaying ? "running" : "paused" }),

      setSessionCount: (count) => set({ sessionCount: count }),

      updateSettings: (newSettings) => {
        const { settings, mode, timerState } = get();

        // Ensure clockSettings exists (backwards compatibility)
        const currentSettings = {
          ...settings,
          clockSettings: settings.clockSettings || {
            format: "12h",
            showSeconds: true,
          },
        };

        const updatedSettings = { ...currentSettings, ...newSettings };

        // Calculate new duration based on mode
        let newDuration = get().duration;
        if (mode === "focus" && newSettings.focusDuration) {
          newDuration = newSettings.focusDuration * 60;
        } else if (mode === "shortBreak" && newSettings.shortBreakDuration) {
          newDuration = newSettings.shortBreakDuration * 60;
        } else if (mode === "longBreak" && newSettings.longBreakDuration) {
          newDuration = newSettings.longBreakDuration * 60;
        }

        // If timer is running or paused, don't reset timeLeft
        // Only update duration for the next session
        if (timerState === "running" || timerState === "paused") {
          set({
            settings: updatedSettings,
            duration: newDuration,
            // Keep current timeLeft as is
          });
        } else {
          // If idle, apply new duration immediately
          set({
            settings: updatedSettings,
            duration: newDuration,
            timeLeft: newDuration,
          });
        }
      },

      reset: () => {
        const { mode, settings } = get();
        let duration: number;

        switch (mode) {
          case "focus":
            duration = settings.focusDuration * 60;
            break;
          case "shortBreak":
            duration = settings.shortBreakDuration * 60;
            break;
          case "longBreak":
            duration = settings.longBreakDuration * 60;
            break;
          case "clock":
            duration = 0; // Clock mode doesn't use timer
            break;
        }

        set({
          timeLeft: duration,
          duration,
          timerState: "idle",
        });
      },

      // Clock mode — enter saves the current Pomodoro state, exit restores it
      enterClockMode: () => {
        const { mode, timeLeft, duration, timerState } = get();
        if (mode === "clock") return;
        // Save snapshot but keep timeLeft/timerState so timer continues running
        set({
          savedPomodoro: { mode, timeLeft, duration, timerState },
          mode: "clock",
        });
      },

      exitClockMode: () => {
        const { savedPomodoro, settings, timeLeft, timerState } = get();
        if (savedPomodoro) {
          set({
            mode: savedPomodoro.mode,
            // Use current timeLeft/timerState — they've been counting down
            timeLeft,
            duration: savedPomodoro.duration,
            timerState,
            savedPomodoro: null,
          });
        } else {
          // No snapshot (e.g. app started in clock mode) — fresh focus
          const duration = settings.focusDuration * 60;
          set({
            mode: "focus",
            timeLeft: duration,
            duration,
            timerState: "idle",
            savedPomodoro: null,
          });
        }
      },

      // Clock Timer Actions
      startClockTimer: () => set({ clockTimerRunning: true }),

      pauseClockTimer: () => set({ clockTimerRunning: false }),

      resetClockTimer: () => {
        const { settings } = get();
        const { timerMode, countdownDuration } = settings.clockSettings;

        set({
          clockTimerSeconds: timerMode === "countdown" ? countdownDuration : 0,
          clockTimerRunning: false,
        });
      },

      tickClockTimer: () => {
        const { clockTimerSeconds, clockTimerRunning, settings } = get();
        if (!clockTimerRunning) return;

        const { timerMode } = settings.clockSettings;

        if (timerMode === "stopwatch") {
          set({ clockTimerSeconds: clockTimerSeconds + 1 });
        } else if (timerMode === "countdown") {
          if (clockTimerSeconds > 0) {
            set({ clockTimerSeconds: clockTimerSeconds - 1 });
          } else {
            // Countdown finished
            set({ clockTimerRunning: false });
          }
        }
      },
    }),
    {
      name: TIMER_STORAGE_KEYS.SETTINGS,
      partialize: (state) => ({
        settings: state.settings,
        sessionCount: state.sessionCount,
        customTags: state.customTags,
      }),
      // Migration: Ensure clockSettings exists when rehydrating from localStorage
      onRehydrateStorage: () => (state) => {
        if (state?.settings && !state.settings.clockSettings) {
          state.settings.clockSettings = {
            format: "12h",
            showClockTime: true,
            showSeconds: true,
            showDate: false,
            timerMode: "none",
            countdownDuration: 300,
          };
        } else if (state?.settings?.clockSettings) {
          // Ensure new fields exist
          if (state.settings.clockSettings.showClockTime === undefined) {
            state.settings.clockSettings.showClockTime = true;
          }
          if (state.settings.clockSettings.showDate === undefined) {
            state.settings.clockSettings.showDate = false;
          }
          if (state.settings.clockSettings.timerMode === undefined) {
            state.settings.clockSettings.timerMode = "none";
          }
          if (state.settings.clockSettings.countdownDuration === undefined) {
            state.settings.clockSettings.countdownDuration = 300;
          }
        }
        if (state?.settings && state.settings.timerBackground === undefined) {
          state.settings.timerBackground = "none";
        }
        if (state?.settings && state.settings.autoStartDelay === undefined) {
          state.settings.autoStartDelay = 3;
        }
        if (state?.settings && state.settings.timerScale === undefined) {
          state.settings.timerScale = "xl";
        }
        // Sync timeLeft/duration with rehydrated settings.
        // These fields are not persisted so they init to DEFAULT_SETTINGS values;
        // after hydration we correct them to match the user's saved durations.
        if (state?.settings && state.mode !== "clock") {
          const s = state.settings;
          const duration =
            state.mode === "shortBreak"
              ? s.shortBreakDuration * 60
              : state.mode === "longBreak"
                ? s.longBreakDuration * 60
                : s.focusDuration * 60;
          state.timeLeft = duration;
          state.duration = duration;
        }
      },
    },
  ),
);
