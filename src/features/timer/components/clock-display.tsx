"use client";

import { useEffect } from "react";
import { cn } from "@/lib/utils";
import { ARIA_LABELS, SPACING } from "../constants";
import { useTimerStore } from "../hooks/use-timer-store";
import type { TimerScale } from "../types";
import { SCALE_TEXT } from "./timer-mode-display";

// Secondary timer scale (stopwatch/countdown shown alongside clock)
const SECONDARY_SCALE: Record<TimerScale, string> = {
  sm: "text-3xl sm:text-4xl",
  md: "text-4xl sm:text-5xl",
  lg: "text-5xl sm:text-6xl",
  xl: "text-6xl sm:text-7xl",
};

interface ClockDisplayProps {
  scale?: TimerScale;
}

export function ClockDisplay({ scale = "md" }: ClockDisplayProps) {
  const { settings, clockTimerSeconds, tickClockTimer } = useTimerStore();
  const scaleClasses = SCALE_TEXT[scale];
  const secondaryScale = SECONDARY_SCALE[scale];
  const clockSettings = settings.clockSettings || {
    format: "12h",
    showSeconds: true,
    showDate: false,
    timerMode: "none",
    countdownDuration: 300,
  };

  const now = new Date();
  const {
    format,
    showClockTime = true,
    showSeconds,
    showDate,
    timerMode,
  } = clockSettings;

  // Tick clock timer every second if running
  useEffect(() => {
    const interval = setInterval(() => {
      tickClockTimer();
    }, 1000);

    return () => clearInterval(interval);
  }, [tickClockTimer]);

  // Format time based on settings
  let displayTime: string;
  let period: string | undefined;

  if (format === "24h") {
    displayTime = showSeconds
      ? `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}:${String(now.getSeconds()).padStart(2, "0")}`
      : `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  } else {
    // 12-hour format
    const hours = now.getHours() % 12 || 12;
    period = now.getHours() >= 12 ? "PM" : "AM";
    displayTime = showSeconds
      ? `${hours}:${String(now.getMinutes()).padStart(2, "0")}:${String(now.getSeconds()).padStart(2, "0")}`
      : `${hours}:${String(now.getMinutes()).padStart(2, "0")}`;
  }

  // Format date
  const dateString = showDate
    ? now.toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : null;

  // Format timer
  const formatTimerSeconds = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hrs > 0) {
      return `${hrs}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    }
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  return (
    <>
      {/* Clock time — hidden when showClockTime is false */}
      {showClockTime && (
        <>
          <div
            className="timer-display flex select-none items-baseline gap-3 drop-shadow-2xl transition-transform duration-300 group-hover:scale-105"
            role="timer"
            aria-label={ARIA_LABELS.CLOCK_DISPLAY}
            aria-live="off"
          >
            <span
              className={cn(
                "font-bold leading-none tracking-tight",
                scaleClasses.time,
              )}
            >
              {displayTime}
            </span>
            {period && (
              <span
                className={cn(
                  "font-medium text-white/80 leading-none",
                  scaleClasses.period,
                )}
              >
                {period}
              </span>
            )}
          </div>

          {showDate && dateString && (
            <div className="mt-3 text-center">
              <span className="font-medium text-lg text-white/70 sm:text-xl">
                {dateString}
              </span>
            </div>
          )}
        </>
      )}

      {/* Stopwatch / Countdown timer */}
      {timerMode !== "none" && (
        <div className={cn("text-center", showClockTime ? "mt-4" : "")}>
          <div className="flex flex-col items-center gap-1">
            <span
              className={cn(
                "font-bold font-mono leading-none tracking-tight",
                showClockTime
                  ? secondaryScale
                  : cn(scaleClasses.time, "drop-shadow-2xl"),
              )}
            >
              {formatTimerSeconds(clockTimerSeconds)}
            </span>
            <span className="font-medium text-white/50 text-xs uppercase tracking-wider">
              {timerMode}
            </span>
          </div>
        </div>
      )}

      {/* Mode label — hidden when showClockTime=false and timerMode is active
          (inline label under numbers already shows the mode in that case) */}
      {(showClockTime || timerMode === "none") && (
        <div
          className={cn(
            "-translate-x-1/2 absolute top-full left-1/2 whitespace-nowrap",
            SPACING.MODE_LABEL_OFFSET,
          )}
        >
          <span className="font-medium text-sm text-white/60 uppercase tracking-widest">
            {showClockTime ? "Current Time" : "Clock"}
          </span>
        </div>
      )}
    </>
  );
}
