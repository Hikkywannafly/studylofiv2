"use client";

import { AnimatePresence, motion } from "motion/react";
import { ARIA_LABELS } from "../constants";
import type { ClockSettings, TimerMode, TimerScale } from "../types";

export const SCALE_TEXT: Record<TimerScale, { time: string; period: string }> =
  {
    sm: { time: "text-5xl sm:text-7xl", period: "text-2xl sm:text-3xl" },
    md: { time: "text-7xl sm:text-9xl", period: "text-3xl sm:text-4xl" },
    lg: {
      time: "text-8xl sm:text-[10rem]",
      period: "text-4xl sm:text-5xl",
    },
    xl: {
      time: "text-9xl sm:text-[13rem]",
      period: "text-5xl sm:text-6xl",
    },
  };

interface TimerModeDisplayProps {
  mode: TimerMode;
  minutes: number;
  seconds: number;
  clockSettings?: ClockSettings;
  scale?: TimerScale;
}

function formatClockTime(
  hours: number,
  minutes: number,
  seconds: number,
  clockSettings: ClockSettings,
): { time: string; period?: string } {
  const { format, showSeconds } = clockSettings;

  if (format === "24h") {
    const timeStr = showSeconds
      ? `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`
      : `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
    return { time: timeStr };
  }

  // 12-hour format
  const period = hours >= 12 ? "PM" : "AM";
  const displayHours = hours % 12 || 12; // Convert 0 to 12 for midnight
  const timeStr = showSeconds
    ? `${String(displayHours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`
    : `${String(displayHours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
  return { time: timeStr, period };
}

export function TimerModeDisplay({
  mode,
  minutes,
  seconds,
  clockSettings,
  scale = "md",
}: TimerModeDisplayProps) {
  const scaleClasses = SCALE_TEXT[scale];
  // For clock mode, use current time
  const isClock = mode === "clock";
  let displayContent: { time: string; period?: string };

  if (isClock && clockSettings) {
    const now = new Date();
    displayContent = formatClockTime(
      now.getHours(),
      now.getMinutes(),
      now.getSeconds(),
      clockSettings,
    );
  } else if (isClock) {
    // Fallback if clockSettings is undefined in clock mode
    const now = new Date();
    const hours = now.getHours() % 12 || 12;
    const period = now.getHours() >= 12 ? "PM" : "AM";
    displayContent = {
      time: `${hours}:${String(now.getMinutes()).padStart(2, "0")}`,
      period,
    };
  } else {
    // Timer mode - show MM:SS
    displayContent = {
      time: `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`,
    };
  }

  return (
    <>
      {/* Timer/Clock Display — animates when mode changes */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={mode}
          initial={{ opacity: 0, y: 8, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8, scale: 0.97 }}
          transition={{ duration: 0.18, ease: [0.4, 0, 0.2, 1] }}
          className="flex items-baseline gap-3"
          role="timer"
          aria-label={
            isClock ? ARIA_LABELS.CLOCK_DISPLAY : ARIA_LABELS.TIMER_DISPLAY
          }
          aria-live="off"
        >
          <span
            className={`timer-display select-none font-bold leading-none tracking-tight drop-shadow-2xl transition-transform duration-300 group-hover:scale-105 ${scaleClasses.time}`}
          >
            {displayContent.time}
          </span>
          {displayContent.period && (
            <span
              className={`font-medium text-white/80 ${scaleClasses.period}`}
            >
              {displayContent.period}
            </span>
          )}
        </motion.div>
      </AnimatePresence>
    </>
  );
}
