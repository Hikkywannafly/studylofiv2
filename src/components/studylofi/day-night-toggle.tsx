"use client";

import { Moon, Sun } from "lucide-react";
import { useSceneStore } from "@/features/scenes/hooks/use-scene-store";
import { cn } from "@/lib/utils";

export function DayNightToggle() {
  const { isDayMode, toggleDayNight } = useSceneStore();

  return (
    <button
      type="button"
      role="switch"
      aria-checked={!isDayMode}
      onClick={toggleDayNight}
      aria-label={isDayMode ? "Switch to Night" : "Switch to Day"}
      title={isDayMode ? "Switch to Night" : "Switch to Day"}
      className={cn(
        "group relative h-[36px] w-14 cursor-pointer overflow-hidden rounded-xl border",
        "backdrop-blur-md transition-all duration-500 ease-out",
        "sm:h-[40px] sm:w-16 sm:rounded-xl",
        isDayMode
          ? "border-amber-300/15 bg-amber-400/10 hover:bg-amber-400/18"
          : "border-indigo-300/12 bg-indigo-500/10 hover:bg-indigo-500/15",
      )}
    >
      {/* Sun icon — fixed left, hidden when thumb is here (day mode) */}
      <div
        className={cn(
          "-translate-y-1/2 absolute top-1/2 left-2 transition-all duration-500",
          isDayMode ? "scale-75 opacity-0" : "opacity-60",
        )}
      >
        <Sun className="size-3.5 text-white/80" strokeWidth={1.5} />
      </div>

      {/* Moon icon — fixed right, hidden when thumb is here (night mode) */}
      <div
        className={cn(
          "-translate-y-1/2 absolute top-1/2 right-2 transition-all duration-500",
          !isDayMode ? "scale-75 opacity-0" : "opacity-60",
        )}
      >
        <Moon className="size-3.5 text-white/80" strokeWidth={1.5} />
      </div>

      {/* Sliding thumb */}
      <div
        className={cn(
          "-translate-y-1/2 absolute top-1/2 z-10 flex items-center justify-center",
          "size-7 rounded-lg border backdrop-blur-sm",
          "shadow-sm transition-all duration-500 ease-out",
          isDayMode
            ? "left-1 border-amber-200/25 bg-amber-100/15 group-hover:bg-amber-100/22"
            : "left-[calc(100%-1.75rem-0.25rem)] border-indigo-200/20 bg-indigo-100/12 group-hover:bg-indigo-100/18",
        )}
      >
        {isDayMode ? (
          <Sun className="size-3.5 text-amber-200" strokeWidth={2} />
        ) : (
          <Moon className="size-3.5 text-indigo-200" strokeWidth={2} />
        )}
      </div>
    </button>
  );
}
