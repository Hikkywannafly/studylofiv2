"use client";

import { cn } from "@/lib/utils";
import { ARIA_LABELS, SPACING } from "../constants";
import type { ModeSelectorProps } from "../types";

const MODE_CONFIG = {
  focus: { label: "Focus", ariaLabel: ARIA_LABELS.MODE_FOCUS },
  shortBreak: { label: "Short", ariaLabel: ARIA_LABELS.MODE_SHORT_BREAK },
  longBreak: { label: "Long", ariaLabel: ARIA_LABELS.MODE_LONG_BREAK },
} as const;

export function ModeSelector({ currentMode, onModeChange }: ModeSelectorProps) {
  return (
    <div className="relative flex flex-col items-center">
      {/* Container with background - appears on hover */}
      <div className="flex items-center gap-3 rounded-full p-1 transition-all duration-500 ease-in-out group-hover:gap-1 group-hover:bg-white/10 group-hover:p-1 group-data-[open]:gap-1 group-data-[open]:bg-white/10 group-data-[open]:p-1">
        {(["focus", "shortBreak", "longBreak"] as const).map((mode) => (
          <button
            key={mode}
            type="button"
            onClick={() => onModeChange(mode)}
            aria-label={MODE_CONFIG[mode].ariaLabel}
            aria-pressed={currentMode === mode}
            className={cn(
              "relative flex items-center justify-center overflow-hidden rounded-full shadow-sm transition-all duration-500 ease-in-out",
              "size-3",
              "group-hover:h-auto group-hover:w-auto group-hover:px-3 group-hover:py-1.5 sm:group-hover:px-4 sm:group-hover:py-2",
              "group-data-[open]:h-auto group-data-[open]:w-auto group-data-[open]:px-3 group-data-[open]:py-1.5 sm:group-data-[open]:px-4 sm:group-data-[open]:py-2",
              currentMode === mode
                ? "scale-125 bg-white shadow-[0_0_10px_rgba(255,255,255,0.5)] group-hover:scale-100 group-hover:shadow-lg group-data-[open]:scale-100 group-data-[open]:shadow-lg"
                : "bg-white/30 hover:bg-white/50 group-hover:bg-white/10 group-data-[open]:bg-white/10",
            )}
          >
            <span
              className={cn(
                "whitespace-nowrap font-semibold text-sm opacity-0 transition-opacity duration-150 ease-in-out group-hover:opacity-100 group-hover:delay-150 group-hover:duration-500 group-data-[open]:opacity-100 group-data-[open]:delay-150 group-data-[open]:duration-500",
                currentMode === mode ? "text-black" : "text-white/70",
              )}
            >
              {MODE_CONFIG[mode].label}
            </span>
          </button>
        ))}
      </div>

      {/* Invisible bridge — absolute so it doesn't affect flex layout height */}
      <div
        className={cn("absolute top-full left-0 w-full", SPACING.HOVER_BRIDGE)}
      />
    </div>
  );
}
