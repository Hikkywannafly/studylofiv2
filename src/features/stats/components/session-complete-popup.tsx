"use client";

import { Play, X, Zap } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { StreakFlame } from "@/components/icons/streak-flame";
import { GlassPanel } from "@/components/primitives";
import { LEVEL_THRESHOLDS } from "../constants";
import { useStatsStore } from "../hooks/use-stats-store";

const MODE_LABELS: Record<string, string> = {
  focus: "Focus",
  shortBreak: "Short Break",
  longBreak: "Long Break",
};

const COMPLETED_LABELS: Record<string, string> = {
  focus: "Focus session complete!",
  shortBreak: "Short break done!",
  longBreak: "Long break done!",
};

interface SessionCompletePopupProps {
  isOpen: boolean;
  onClose: () => void;
  completedMode: "focus" | "shortBreak" | "longBreak";
  durationMinutes: number;
  xpEarned: number;
  taskName?: string;
  onMarkTaskDone?: () => void;
  nextMode: "focus" | "shortBreak" | "longBreak";
  nextDurationMinutes: number;
  autoStartCountdown: number | null;
  onStartNow: () => void;
  onCancelAutoStart: () => void;
}

export function SessionCompletePopup({
  isOpen,
  onClose,
  completedMode,
  durationMinutes,
  xpEarned,
  taskName,
  onMarkTaskDone,
  nextMode,
  nextDurationMinutes,
  autoStartCountdown,
  onStartNow,
  onCancelAutoStart,
}: SessionCompletePopupProps) {
  const { currentStreak, calculateLevel } = useStatsStore();
  const { level } = calculateLevel();
  const levelInfo =
    LEVEL_THRESHOLDS.find((t) => t.level === level) ?? LEVEL_THRESHOLDS[0];
  const isFocus = completedMode === "focus";

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 60 }}
          transition={{ duration: 0.35, type: "spring", bounce: 0.15 }}
          className="-translate-x-1/2 pointer-events-auto fixed bottom-6 left-1/2 z-[9999]"
        >
          <GlassPanel
            variant="elevated"
            padding="lg"
            className="!border-0 !bg-black/90 !shadow-none w-[360px] space-y-4 rounded-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between">
              <span className="font-semibold text-white">
                {COMPLETED_LABELS[completedMode]}
              </span>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-1 text-white/40 transition-colors hover:bg-white/10 hover:text-white/80"
              >
                <X className="size-4" />
              </button>
            </div>

            {/* XP + streak — focus sessions only */}
            {isFocus && (
              <>
                <div className="flex items-center gap-4 text-sm">
                  <span className="text-white/80">{durationMinutes} min</span>
                  <span className="flex items-center gap-1 text-yellow-300">
                    <Zap className="size-3.5" />+{xpEarned} XP
                  </span>
                  {currentStreak > 0 && (
                    <span className="flex items-center gap-1 text-orange-400">
                      <StreakFlame className="mb-2 size-5" />
                      Day {currentStreak}
                    </span>
                  )}
                </div>
                <div className="text-white/40 text-xs">
                  Lv.{level} {levelInfo.title}
                </div>
              </>
            )}

            {/* Active task — focus sessions only */}
            {isFocus && taskName && (
              <div className="flex items-center justify-between rounded-lg bg-white/5 px-3 py-2">
                <span className="truncate text-sm text-white/70">
                  {taskName}
                </span>
                {onMarkTaskDone && (
                  <button
                    type="button"
                    onClick={onMarkTaskDone}
                    className="shrink-0 rounded-md bg-white/10 px-2.5 py-1 text-white text-xs transition-colors hover:bg-white/20"
                  >
                    Mark done
                  </button>
                )}
              </div>
            )}

            {/* Up next */}
            <div className="rounded-xl bg-white/5 px-3 py-2.5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/40 text-xs">Up next</p>
                  <p className="mt-0.5 font-medium text-sm text-white">
                    {MODE_LABELS[nextMode]}
                    <span className="ml-2 font-normal text-white/50">
                      {nextDurationMinutes} min
                    </span>
                  </p>
                </div>
                {autoStartCountdown !== null && (
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-white/50 text-xs tabular-nums">
                      {autoStartCountdown}s
                    </span>
                    <button
                      type="button"
                      onClick={onCancelAutoStart}
                      className="rounded-md px-2 py-0.5 text-white/40 text-xs transition-colors hover:bg-white/10 hover:text-white/70"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Start now */}
            <button
              type="button"
              onClick={onStartNow}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-white/10 py-2.5 font-medium text-sm text-white transition-all duration-200 hover:bg-white/15 active:scale-[0.98]"
            >
              <Play className="size-3.5 fill-current" />
              Start {MODE_LABELS[nextMode]} now
            </button>
          </GlassPanel>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
