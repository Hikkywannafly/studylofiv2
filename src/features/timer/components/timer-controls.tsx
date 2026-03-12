"use client";

import { Clock, Pause, Play, RotateCcw, Settings, Timer } from "lucide-react";
import { GlassButton } from "@/components/primitives";
import { cn } from "@/lib/utils";
import { ARIA_LABELS, SPACING } from "../constants";
import type { ClockTimerMode, TimerControlsProps } from "../types";

export function TimerControls({
  isClockMode,
  timerState,
  isModified,
  clockTimerMode,
  clockTimerRunning,
  onToggleClock,
  onTogglePlay,
  onReset,
  onOpenSettings,
  onOpenClockSettings,
  onSetClockTimerMode,
  onToggleClockTimer,
  onResetClockTimer,
  onPlayClick,
}: TimerControlsProps) {
  return (
    <div
      className={cn(
        "-translate-x-1/2 absolute top-full left-1/2 flex translate-y-1 items-center justify-center opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-data-[open]:translate-y-0 group-data-[open]:opacity-100",
        SPACING.CONTROLS_OFFSET,
      )}
    >
      {/* Invisible strip — extends upward to bridge gap between timer and controls */}
      <div
        className="-inset-x-40 -top-3 -z-10 absolute bottom-0"
        aria-hidden="true"
      />

      {isClockMode ? (
        <div className="flex items-center gap-3">
          {/* Clock/Timer Toggle */}
          <GlassButton
            onClick={onToggleClock}
            aria-label={ARIA_LABELS.TIMER_TOGGLE}
            variant="active"
            size="xl"
            className="transition-transform hover:scale-105 active:scale-95"
          >
            <Timer className="size-7" strokeWidth={2.5} />
          </GlassButton>

          {/* Quick clock timer mode switcher */}
          <div className="flex items-center gap-1 rounded-full bg-white/10 p-1">
            {(["none", "stopwatch", "countdown"] as ClockTimerMode[]).map(
              (m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => onSetClockTimerMode(m)}
                  className={cn(
                    "rounded-full px-3 py-1.5 font-medium text-xs capitalize transition-all duration-200",
                    clockTimerMode === m
                      ? "bg-white text-black"
                      : "text-white/60 hover:text-white",
                  )}
                >
                  {m === "none"
                    ? "Off"
                    : m === "stopwatch"
                      ? "Stopwatch"
                      : "Countdown"}
                </button>
              ),
            )}
          </div>

          {/* Play/Pause + Reset for clock sub-timer */}
          {clockTimerMode !== "none" && (
            <>
              <button
                type="button"
                onClick={() => {
                  onPlayClick?.();
                  onToggleClockTimer();
                }}
                aria-label={clockTimerRunning ? "Pause timer" : "Start timer"}
                className="rounded-full bg-white/10 p-3 text-white transition-all duration-200 hover:scale-110 hover:bg-white/20 active:scale-95"
              >
                {clockTimerRunning ? (
                  <Pause className="size-5 fill-current" />
                ) : (
                  <Play className="size-5 translate-x-0.5 fill-current" />
                )}
              </button>
              <button
                type="button"
                onClick={onResetClockTimer}
                aria-label="Reset timer"
                className="rounded-full bg-white/10 p-3 text-white transition-all duration-200 hover:scale-110 hover:bg-white/20 active:scale-95"
              >
                <RotateCcw className="size-5" strokeWidth={2.5} />
              </button>
            </>
          )}

          {/* Clock Settings */}
          <button
            type="button"
            onClick={onOpenClockSettings}
            aria-label={ARIA_LABELS.CLOCK_SETTINGS_BUTTON}
            className="rounded-full bg-white/10 p-3 text-white transition-all duration-200 hover:scale-110 hover:bg-white/20 active:scale-95"
          >
            <Settings className="size-5" strokeWidth={2.5} />
          </button>
        </div>
      ) : (
        <div className="relative flex items-center gap-4">
          {/* Clock Toggle */}
          <button
            type="button"
            onClick={onToggleClock}
            aria-label={ARIA_LABELS.CLOCK_TOGGLE}
            className="rounded-full bg-white/10 p-3 text-white transition-all duration-200 hover:scale-110 hover:bg-white/20 active:scale-95"
          >
            <Clock className="size-5" strokeWidth={2.5} />
          </button>

          {/* Play/Pause */}
          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={
              timerState === "running"
                ? ARIA_LABELS.PAUSE_BUTTON
                : ARIA_LABELS.PLAY_BUTTON
            }
            className="rounded-full bg-white/70 px-8 py-3.5 font-extrabold text-black text-xl transition-all duration-200 hover:bg-white/90 active:scale-95"
          >
            {timerState === "running" ? "Pause" : "Start"}
          </button>

          {/* Timer Settings */}
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label={ARIA_LABELS.SETTINGS_BUTTON}
            className="rounded-full bg-white/10 p-3 text-white transition-all duration-200 hover:scale-110 hover:bg-white/20 active:scale-95"
          >
            <Settings className="size-5" strokeWidth={2.5} />
          </button>

          {/* Reset — absolutely positioned so it doesn't shift the centered layout */}
          <button
            type="button"
            onClick={onReset}
            aria-label={ARIA_LABELS.RESET_BUTTON}
            disabled={!isModified}
            className={cn(
              "-right-14 absolute rounded-full bg-white/10 p-3 text-white transition-all duration-200",
              isModified
                ? "pointer-events-auto opacity-100 hover:scale-110 hover:bg-white/20 active:scale-95"
                : "pointer-events-none opacity-0",
            )}
          >
            <RotateCcw className="size-5" strokeWidth={2.5} />
          </button>
        </div>
      )}
    </div>
  );
}
