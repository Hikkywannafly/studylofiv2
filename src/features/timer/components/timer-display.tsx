"use client";

import { Bookmark } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type * as React from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { GlassPanel } from "@/components/primitives";
import { LevelUpToast, SessionCompletePopup } from "@/features/stats";
import { LEVEL_THRESHOLDS } from "@/features/stats/constants";
import { useStatsStore } from "@/features/stats/hooks/use-stats-store";
import { useTaskStore } from "@/features/tasks/hooks/use-task-store";
import type { Task } from "@/features/tasks/types";
import { useAuthStore } from "@/hooks/use-auth-store";
import { useUIStore } from "@/hooks/use-ui-store";
import { insertSessionToDb } from "@/lib/sync/sync-session";
import { syncDailyStatsToDb, syncProfileToDb } from "@/lib/sync/sync-stats";
import { getLocalDateString } from "@/lib/timezone";
import { cn } from "@/lib/utils";
import { useDraggable } from "../hooks/use-draggable";
import { useTimerAudio } from "../hooks/use-timer-audio";
import { useTimerNotifications } from "../hooks/use-timer-notifications";
import { useTimerStore } from "../hooks/use-timer-store";
import type { TimerMode } from "../types";
import { ClockDisplay } from "./clock-display";
import { ClockSettingsModal } from "./clock-settings-modal";
import { ModeSelector } from "./mode-selector";
import { TagModal } from "./tag-modal";
import { TagSelector } from "./tag-selector";
import { TimerControls } from "./timer-controls";
import { TimerModeDisplay } from "./timer-mode-display";

interface TimerDisplayProps extends React.ComponentPropsWithoutRef<"div"> {}

interface ActiveTaskBadgeProps {
  task: Pick<
    Task,
    "title" | "tag" | "completedPomodoros" | "estimatedPomodoros"
  >;
}

function ActiveTaskBadge({ task }: ActiveTaskBadgeProps) {
  return (
    <GlassPanel padding="sm" className="flex items-center gap-2 rounded-full">
      <div
        className="size-2 rounded-full"
        style={{ backgroundColor: task.tag.color }}
        aria-hidden="true"
      />
      <span className="font-medium text-white/90 text-xl">{task.title}</span>
      <span className="text-white/50 text-xs">
        {task.completedPomodoros}/{task.estimatedPomodoros}
      </span>
    </GlassPanel>
  );
}

export function TimerDisplay({ className, ...props }: TimerDisplayProps) {
  const {
    mode,
    timerState,
    timeLeft,
    sessionCount,
    duration,
    setMode,
    setIsPlaying,
    setTimeLeft,
    setSessionCount,
    reset,
    settings,
    sessionTag,
    savedPomodoro,
    clockTimerRunning,
    startClockTimer,
    pauseClockTimer,
    resetClockTimer,
    updateSettings,
    enterClockMode,
    exitClockMode,
  } = useTimerStore();

  const { tasks, activeTaskId, incrementTaskPomodoro } = useTaskStore();
  const { addSession } = useStatsStore();
  const { toggleTimerSettings, setFocusMode } = useUIStore();
  const userId = useAuthStore((s) => s.user?.id);
  const { playNotification, playClick } = useTimerAudio();
  const { showNotification, requestPermission } = useTimerNotifications();

  // Draggable functionality
  const {
    ref: dragRef,
    position,
    isDragging,
    dragHandleProps,
  } = useDraggable({
    storageKey: "studylofi_timer_position",
  });

  const activeTask = tasks.find((t) => t.id === activeTaskId);

  // Clock mode state
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isClockSettingsOpen, setIsClockSettingsOpen] = useState(false);
  const [isTagModalOpen, setIsTagModalOpen] = useState(false);
  const [isTagSelectorOpen, setIsTagSelectorOpen] = useState(false);

  // Session complete popup state
  const [sessionPopup, setSessionPopup] = useState<{
    isOpen: boolean;
    completedMode: "focus" | "shortBreak" | "longBreak";
    durationMinutes: number;
    xpEarned: number;
    taskName?: string;
    nextMode: "focus" | "shortBreak" | "longBreak";
    nextDurationMinutes: number;
  }>({
    isOpen: false,
    completedMode: "focus",
    durationMinutes: 0,
    xpEarned: 0,
    nextMode: "shortBreak",
    nextDurationMinutes: 5,
  });

  // Auto-start countdown (null = not counting, number = seconds remaining)
  const [autoStartCountdown, setAutoStartCountdown] = useState<number | null>(
    null,
  );
  const autoStartCountdownRef = useRef<NodeJS.Timeout | null>(null);

  // Level-up toast state
  const [levelUpToast, setLevelUpToast] = useState<{
    isOpen: boolean;
    newLevel: number;
    newTitle: string;
  }>({ isOpen: false, newLevel: 0, newTitle: "" });

  // Refs to prevent race conditions and memory leaks
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const clockIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Stable ref so interval callback never goes stale
  const timeLeftRef = useRef(timeLeft);

  const isClockMode = mode === "clock";

  const minutes = isClockMode
    ? currentTime.getHours()
    : Math.floor(timeLeft / 60);
  const seconds = isClockMode ? currentTime.getMinutes() : timeLeft % 60;

  // Check if timer has been modified (not at original duration)
  const isModified = timeLeft < duration;

  // Request notification permission on mount
  useEffect(() => {
    requestPermission();
  }, [requestPermission]);

  // Auto-enable focus mode when timer is running (non-clock), disable when paused/idle
  useEffect(() => {
    if (isClockMode) return;
    setFocusMode(timerState === "running");
  }, [timerState, isClockMode, setFocusMode]);

  // Clean up all intervals on unmount
  useEffect(() => {
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      if (clockIntervalRef.current) clearInterval(clockIntervalRef.current);
      if (autoStartCountdownRef.current)
        clearInterval(autoStartCountdownRef.current);
    };
  }, []);

  // Auto-start countdown tick
  useEffect(() => {
    if (autoStartCountdown === null) {
      if (autoStartCountdownRef.current) {
        clearInterval(autoStartCountdownRef.current);
        autoStartCountdownRef.current = null;
      }
      return;
    }

    // Countdown reached 0 — start next session and close popup
    if (autoStartCountdown <= 0) {
      setAutoStartCountdown(null);
      setIsPlaying(true);
      setSessionPopup((s) => ({ ...s, isOpen: false }));
      return;
    }

    autoStartCountdownRef.current = setInterval(() => {
      setAutoStartCountdown((prev) => {
        if (prev === null) return null;
        return prev - 1; // allow reaching 0; the <= 0 branch above handles it
      });
    }, 1000);

    return () => {
      if (autoStartCountdownRef.current) {
        clearInterval(autoStartCountdownRef.current);
        autoStartCountdownRef.current = null;
      }
    };
  }, [autoStartCountdown, setIsPlaying]);

  // Update clock every second in clock mode
  useEffect(() => {
    if (!isClockMode) {
      if (clockIntervalRef.current) {
        clearInterval(clockIntervalRef.current);
        clockIntervalRef.current = null;
      }
      return;
    }

    clockIntervalRef.current = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => {
      if (clockIntervalRef.current) {
        clearInterval(clockIntervalRef.current);
        clockIntervalRef.current = null;
      }
    };
  }, [isClockMode]);

  const handleTimerComplete = useCallback(() => {
    // In clock mode, use savedPomodoro's mode as the effective pomodoro mode
    if (isClockMode && !savedPomodoro) return;
    const effectiveMode = (isClockMode ? savedPomodoro!.mode : mode) as
      | "focus"
      | "shortBreak"
      | "longBreak";

    // Play notification sound
    playNotification(settings.notificationSound, settings.volume);

    // Show browser notification
    showNotification(effectiveMode);

    // Capture state before addSession for delta + level-up detection
    const statsBefore = useStatsStore.getState();
    const xpBeforeSession = statsBefore.xp;
    const levelBefore = statsBefore.calculateLevel().level;

    // Save session to stats
    const now = new Date();
    const sessionDuration = Math.floor(
      (effectiveMode === "focus"
        ? settings.focusDuration
        : effectiveMode === "shortBreak"
          ? settings.shortBreakDuration
          : settings.longBreakDuration) * 60,
    );
    const durationMinutes = Math.floor(sessionDuration / 60);
    const startedAt = new Date(now.getTime() - sessionDuration * 1000);

    addSession({
      mode: effectiveMode,
      duration: durationMinutes,
      taskId: activeTaskId || undefined,
      tagName: sessionTag?.name,
      tagColor: sessionTag?.color,
      startedAt,
      completedAt: now,
      interrupted: false,
    });

    // Compute next mode + duration (needed for popup before setMode is called)
    let nextMode: "focus" | "shortBreak" | "longBreak";
    if (effectiveMode === "focus") {
      const nextCount = sessionCount + 1;
      nextMode =
        settings.longBreakInterval > 0 &&
        nextCount % settings.longBreakInterval === 0
          ? "longBreak"
          : "shortBreak";
    } else {
      nextMode = "focus";
    }
    const nextDurationMinutes =
      nextMode === "focus"
        ? settings.focusDuration
        : nextMode === "shortBreak"
          ? settings.shortBreakDuration
          : settings.longBreakDuration;

    // Show session complete popup for all modes
    if (effectiveMode === "focus") {
      const statsAfter = useStatsStore.getState();
      const xpEarned = statsAfter.xp - xpBeforeSession;
      const levelAfter = statsAfter.calculateLevel().level;

      setSessionPopup({
        isOpen: true,
        completedMode: effectiveMode,
        durationMinutes,
        xpEarned,
        taskName: activeTask?.title,
        nextMode,
        nextDurationMinutes,
      });

      // Level up detection
      if (levelAfter > levelBefore) {
        const info = LEVEL_THRESHOLDS.find((t) => t.level === levelAfter);
        setLevelUpToast({
          isOpen: true,
          newLevel: levelAfter,
          newTitle: info?.title ?? "Unknown",
        });
      }
    } else {
      // Break complete — lighter popup (no XP)
      setSessionPopup({
        isOpen: true,
        completedMode: effectiveMode,
        durationMinutes,
        xpEarned: 0,
        nextMode,
        nextDurationMinutes,
      });
    }

    // Sync to DB for logged-in users (fire-and-forget)
    if (!userId) {
      console.warn(
        "[timer] session complete but userId is falsy — skipping DB sync",
      );
    }
    if (userId) {
      const dateStr = getLocalDateString();

      insertSessionToDb(userId, {
        mode: effectiveMode,
        durationMinutes,
        taskId: activeTaskId || undefined,
        tagName: sessionTag?.name,
        tagColor: sessionTag?.color,
        startedAt,
        completedAt: now,
        interrupted: false,
      });

      // SET-based sync — always reflects current localStorage state (no drift)
      console.warn(
        "[timer] syncing session to DB, mode:",
        effectiveMode,
        "userId:",
        userId,
      );
      const statsNow = useStatsStore.getState();
      const { level } = statsNow.calculateLevel();
      syncProfileToDb(userId, {
        xp: statsNow.xp,
        level,
        currentStreak: statsNow.currentStreak,
        bestStreak: statsNow.bestStreak,
        totalFocusTime: statsNow.totalFocusTime,
        totalSessions: statsNow.totalSessions,
        lastSessionDate: dateStr,
      });
      const todayStats = statsNow.getTodayStats();
      if (todayStats) {
        syncDailyStatsToDb(userId, todayStats);
      }
    }

    // Increment task pomodoro count
    if (effectiveMode === "focus" && activeTaskId) {
      incrementTaskPomodoro(activeTaskId);
    }

    // Determine next mode
    if (effectiveMode === "focus") {
      const nextCount = sessionCount + 1;
      setSessionCount(nextCount);

      if (
        settings.longBreakInterval > 0 &&
        nextCount % settings.longBreakInterval === 0
      ) {
        setMode("longBreak");
      } else {
        setMode("shortBreak");
      }
    } else {
      setMode("focus");
    }

    // Auto-start if enabled
    const shouldAutoStart =
      (effectiveMode === "focus" && settings.autoStartBreaks) ||
      (effectiveMode !== "focus" && settings.autoStartPomodoros);

    if (shouldAutoStart) {
      const delay = settings.autoStartDelay ?? 3;
      if (delay <= 0) {
        setIsPlaying(true);
      } else {
        setAutoStartCountdown(delay);
      }
    } else {
      setIsPlaying(false);
    }
  }, [
    mode,
    savedPomodoro,
    isClockMode,
    sessionCount,
    settings,
    activeTaskId,
    sessionTag,
    userId,
    addSession,
    incrementTaskPomodoro,
    setMode,
    setSessionCount,
    setIsPlaying,
    playNotification,
    showNotification,
    activeTask?.title,
  ]);

  // Keep refs in sync with latest values so the interval never closes over stale state
  const handleTimerCompleteRef = useRef(handleTimerComplete);
  useEffect(() => {
    timeLeftRef.current = timeLeft;
    handleTimerCompleteRef.current = handleTimerComplete;
  });

  // Timer logic — only recreates when play state changes, not every tick
  // Runs even in clock mode so the background pomodoro keeps counting
  useEffect(() => {
    if (timerState !== "running") {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
        timerIntervalRef.current = null;
      }
      return;
    }

    timerIntervalRef.current = setInterval(() => {
      const current = timeLeftRef.current;
      setTimeLeft(current - 1);
      if (current <= 1) {
        handleTimerCompleteRef.current();
      }
    }, 1000);

    return () => {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
        timerIntervalRef.current = null;
      }
    };
  }, [timerState, setTimeLeft]);

  const cancelAutoStart = () => {
    setAutoStartCountdown(null);
    setIsPlaying(false);
  };

  const handleStartNow = () => {
    setAutoStartCountdown(null);
    setIsPlaying(true);
    setSessionPopup((s) => ({ ...s, isOpen: false }));
  };

  // Toggle between timer and clock mode — preserves active Pomodoro session
  const handleToggleClock = () => {
    if (isClockMode) {
      exitClockMode();
    } else {
      enterClockMode();
    }
  };

  const bg = settings.timerBackground ?? "none";

  return (
    // biome-ignore lint/a11y/useSemanticElements: Draggable container requires div for positioning and layout
    <div
      ref={dragRef}
      role="button"
      tabIndex={0}
      className={cn(
        "group pointer-events-auto relative flex min-w-[400px] flex-col items-center justify-center pt-14 pr-12 pb-16 pl-12 font-sans text-white transition-all ease-in-out",
        // Background: none — only on hover/drag
        bg === "none" &&
          !isDragging &&
          "duration-500 hover:rounded-3xl hover:bg-black/40 hover:backdrop-blur-md",
        bg === "none" &&
          isDragging &&
          "rounded-3xl bg-black/50 shadow-2xl backdrop-blur-md",
        // Background: subtle — always visible, lighter
        bg === "subtle" && "rounded-3xl bg-black/30 shadow-lg backdrop-blur-md",
        // Background: strong — always visible, solid
        bg === "strong" &&
          "rounded-3xl bg-black/60 shadow-2xl backdrop-blur-xl",
        className,
      )}
      style={{
        position: "fixed",
        left: position.x || "50%",
        top: position.y || "50%",
        transform: "translate(-50%, -50%)",
        transformOrigin: "center center",
        ...(dragHandleProps.style as React.CSSProperties),
      }}
      data-open={isTagSelectorOpen || undefined}
      onMouseDown={dragHandleProps.onMouseDown}
      onTouchStart={dragHandleProps.onTouchStart}
      onKeyDown={(e) => {
        // Allow dragging with keyboard (arrow keys)
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
        }
      }}
      {...props}
    >
      {/* Tag + Mode selectors — stacked above timer, tag on top */}
      {!isClockMode ? (
        <div className="-translate-x-1/2 absolute bottom-full left-1/2 flex flex-col items-center gap-2 pb-2">
          {/* Active Task Badge */}
          {activeTask && (
            <div className="opacity-0 transition-all duration-300 group-hover:opacity-100 group-data-[open]:opacity-100">
              <ActiveTaskBadge task={activeTask} />
            </div>
          )}
          {/* Tag Selector — visible on hover or when open */}
          <div className="opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-data-[open]:opacity-100">
            <TagSelector onOpenChange={setIsTagSelectorOpen} />
          </div>
          {/* Mode dots */}
          <ModeSelector
            currentMode={mode as Exclude<TimerMode, "clock">}
            onModeChange={(newMode) => setMode(newMode)}
          />
        </div>
      ) : (
        <div
          className="-translate-x-1/2 absolute bottom-full left-1/2"
          aria-hidden="true"
        >
          <div className="h-[12px]" />
        </div>
      )}

      {/* Timer Display — AnimatePresence handles clock ↔ timer transition */}
      <div className="relative">
        <AnimatePresence mode="wait" initial={false}>
          {isClockMode ? (
            <motion.div
              key="clock"
              initial={{ opacity: 0, y: 12, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.95 }}
              transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
            >
              <ClockDisplay scale={settings.timerScale ?? "md"} />
              {/* Focus session running — shown only when actively playing */}
              {savedPomodoro && timerState === "running" && (
                <div className="mt-3 flex flex-col items-center gap-1">
                  <span className="font-mono font-semibold text-4xl text-white/60 tabular-nums">
                    {String(Math.floor(timeLeft / 60)).padStart(2, "0")}:
                    {String(timeLeft % 60).padStart(2, "0")}
                  </span>
                  <span className="font-medium text-white/40 text-xs uppercase tracking-wider">
                    {savedPomodoro.mode === "focus"
                      ? "Focus"
                      : savedPomodoro.mode === "shortBreak"
                        ? "Short Break"
                        : "Long Break"}
                  </span>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="timer"
              initial={{ opacity: 0, y: 12, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.95 }}
              transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
            >
              <TimerModeDisplay
                mode={mode}
                minutes={minutes}
                seconds={seconds}
                clockSettings={settings.clockSettings}
                scale={settings.timerScale ?? "md"}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Session tag — absolute so it doesn't shift timer digits from center */}
      {!isClockMode && sessionTag && (
        <button
          type="button"
          onClick={() => setIsTagModalOpen(true)}
          className="-translate-x-1/2 absolute bottom-5 left-1/2 flex items-center gap-2 whitespace-nowrap rounded-lg px-2 py-1 text-white/60 text-xl transition-colors hover:bg-white/10 hover:text-white/90"
        >
          <Bookmark className="size-4 shrink-0" />
          <span className="max-w-[200px] truncate font-bold text-white text-xl sm:text-lg">
            {sessionTag.name}
          </span>
        </button>
      )}

      {/* Controls - Below timer display */}
      <TimerControls
        isClockMode={isClockMode}
        timerState={timerState}
        isModified={isModified}
        clockTimerMode={settings.clockSettings?.timerMode ?? "none"}
        clockTimerRunning={clockTimerRunning}
        onToggleClock={handleToggleClock}
        onTogglePlay={() => {
          playClick(Math.max(0.5, settings.volume / 100));
          if (autoStartCountdown !== null) {
            cancelAutoStart();
          } else {
            setIsPlaying(timerState !== "running");
          }
        }}
        onReset={() => {
          setAutoStartCountdown(null);
          reset();
        }}
        onOpenSettings={toggleTimerSettings}
        onOpenClockSettings={() => setIsClockSettingsOpen(true)}
        onSetClockTimerMode={(m) => {
          updateSettings({
            clockSettings: { ...settings.clockSettings, timerMode: m },
          });
          resetClockTimer();
        }}
        onToggleClockTimer={() => {
          if (clockTimerRunning) {
            pauseClockTimer();
          } else {
            startClockTimer();
          }
        }}
        onResetClockTimer={resetClockTimer}
        onPlayClick={() => playClick(Math.max(0.1, settings.volume / 100))}
      />

      {/* Clock Settings Modal */}
      <ClockSettingsModal
        isOpen={isClockSettingsOpen}
        onClose={() => setIsClockSettingsOpen(false)}
      />

      {/* Tag / Tasks Modal */}
      <TagModal
        isOpen={isTagModalOpen}
        onClose={() => setIsTagModalOpen(false)}
      />

      {/* Session Complete Popup */}
      <SessionCompletePopup
        isOpen={sessionPopup.isOpen}
        onClose={() => setSessionPopup((s) => ({ ...s, isOpen: false }))}
        completedMode={sessionPopup.completedMode}
        durationMinutes={sessionPopup.durationMinutes}
        xpEarned={sessionPopup.xpEarned}
        taskName={sessionPopup.taskName}
        nextMode={sessionPopup.nextMode}
        nextDurationMinutes={sessionPopup.nextDurationMinutes}
        autoStartCountdown={autoStartCountdown}
        onStartNow={handleStartNow}
        onCancelAutoStart={cancelAutoStart}
        onMarkTaskDone={
          activeTaskId
            ? () => {
                useTaskStore.getState().toggleTaskComplete(activeTaskId);
                setSessionPopup((s) => ({ ...s, isOpen: false }));
              }
            : undefined
        }
      />

      {/* Level Up Toast */}
      <LevelUpToast
        isOpen={levelUpToast.isOpen}
        onClose={() => setLevelUpToast((s) => ({ ...s, isOpen: false }))}
        newLevel={levelUpToast.newLevel}
        newTitle={levelUpToast.newTitle}
      />
    </div>
  );
}
