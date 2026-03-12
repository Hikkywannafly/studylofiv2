import { nanoid } from "nanoid";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { getLastNDays, getLocalDateString, isYesterday } from "@/lib/timezone";
import {
  COMPLETION_BONUS_XP,
  LEVEL_THRESHOLDS,
  STATS_STORAGE_KEYS,
  STREAK_BONUS_TIERS,
  XP_PER_FOCUS_MINUTE,
} from "../constants";
import type { DailyStats, PomodoroSession, UserStats } from "../types";

interface StatsStore extends UserStats {
  // Actions
  addSession: (session: Omit<PomodoroSession, "id">) => void;
  getTodayStats: () => DailyStats | undefined;
  getWeekStats: () => DailyStats[];
  calculateLevel: () => {
    level: number;
    xp: number;
    xpForNextLevel: number;
  };
  resetStats: () => void;
}

const calculateLevelFromXP = (
  xp: number,
): { level: number; xpForNextLevel: number } => {
  let level = 1;
  let xpForNextLevel = (LEVEL_THRESHOLDS[1]?.xp as number) || 100;

  for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
    if (xp >= LEVEL_THRESHOLDS[i].xp) {
      level = LEVEL_THRESHOLDS[i].level;
      xpForNextLevel = (LEVEL_THRESHOLDS[i + 1]?.xp as number) || xp + 100;
      break;
    }
  }

  return { level, xpForNextLevel };
};

/**
 * Calculate XP earned for a single session, including streak bonus and
 * completion bonus.
 */
function calculateSessionXP(
  durationMinutes: number,
  currentStreak: number,
  interrupted: boolean,
): number {
  if (durationMinutes <= 0) return 0;

  let xp = durationMinutes * XP_PER_FOCUS_MINUTE;

  // Streak bonus (highest matching tier)
  for (const tier of STREAK_BONUS_TIERS) {
    if (currentStreak >= tier.minStreak) {
      xp = Math.round(xp * (1 + tier.bonus));
      break;
    }
  }

  // Completion bonus for non-interrupted sessions
  if (!interrupted) {
    xp += COMPLETION_BONUS_XP;
  }

  return xp;
}

export const useStatsStore = create<StatsStore>()(
  persist(
    (set, get) => ({
      // Initial State
      totalSessions: 0,
      totalFocusTime: 0,
      currentStreak: 0,
      bestStreak: 0,
      level: 1,
      xp: 0,
      lastSessionDate: "",
      dailyStats: [],

      // Actions
      addSession: (sessionData) => {
        const session: PomodoroSession = {
          ...sessionData,
          id: nanoid(),
        };

        const today = getLocalDateString();
        const {
          dailyStats,
          totalSessions,
          totalFocusTime,
          xp,
          currentStreak,
          bestStreak,
          lastSessionDate,
        } = get();

        // ── Update daily stats ──────────────────────────────
        const todayStatsIndex = dailyStats.findIndex((s) => s.date === today);
        const updatedDailyStats = [...dailyStats];

        const isFocus = session.mode === "focus";

        if (todayStatsIndex >= 0) {
          const existing = updatedDailyStats[todayStatsIndex];
          const updatedTagBreakdown = [...(existing.tagBreakdown ?? [])];

          // Update tag breakdown if focus session has a tag
          if (isFocus && session.tagName) {
            const tagIdx = updatedTagBreakdown.findIndex(
              (t) => t.tagName === session.tagName,
            );
            if (tagIdx >= 0) {
              updatedTagBreakdown[tagIdx] = {
                ...updatedTagBreakdown[tagIdx],
                focusMinutes:
                  updatedTagBreakdown[tagIdx].focusMinutes + session.duration,
              };
            } else {
              updatedTagBreakdown.push({
                tagName: session.tagName,
                tagColor: session.tagColor ?? "#94a3b8",
                focusMinutes: session.duration,
              });
            }
          }

          updatedDailyStats[todayStatsIndex] = {
            ...existing,
            totalSessions: existing.totalSessions + 1,
            totalFocusMinutes: isFocus
              ? existing.totalFocusMinutes + session.duration
              : existing.totalFocusMinutes,
            totalBreakMinutes: !isFocus
              ? existing.totalBreakMinutes + session.duration
              : existing.totalBreakMinutes,
            tagBreakdown: updatedTagBreakdown,
          };
        } else {
          const tagBreakdown =
            isFocus && session.tagName
              ? [
                  {
                    tagName: session.tagName,
                    tagColor: session.tagColor ?? "#94a3b8",
                    focusMinutes: session.duration,
                  },
                ]
              : [];

          updatedDailyStats.push({
            date: today,
            totalSessions: 1,
            totalFocusMinutes: isFocus ? session.duration : 0,
            totalBreakMinutes: !isFocus ? session.duration : 0,
            completedTasks: 0,
            tagBreakdown,
          });
        }

        // ── Update streak (timezone-aware) ──────────────────
        let newStreak = currentStreak;
        if (lastSessionDate && isYesterday(lastSessionDate)) {
          // Studied yesterday → extend streak
          if (today !== lastSessionDate) {
            newStreak += 1;
          }
          // If lastSessionDate === today, streak stays the same
        } else if (lastSessionDate !== today) {
          // Missed a day (or first session ever) → reset to 1
          newStreak = 1;
        }
        const newBestStreak = Math.max(newStreak, bestStreak);

        // ── Calculate XP (focus sessions only) ──────────────
        const earnedXP = isFocus
          ? calculateSessionXP(session.duration, newStreak, session.interrupted)
          : 0;
        const newXP = xp + earnedXP;
        const { level: newLevel } = calculateLevelFromXP(newXP);

        set({
          totalSessions: totalSessions + 1,
          totalFocusTime: isFocus
            ? totalFocusTime + session.duration
            : totalFocusTime,
          dailyStats: updatedDailyStats,
          xp: newXP,
          level: newLevel,
          currentStreak: newStreak,
          bestStreak: newBestStreak,
          lastSessionDate: today,
        });
      },

      getTodayStats: () => {
        const today = getLocalDateString();
        return get().dailyStats.find((s) => s.date === today);
      },

      getWeekStats: () => {
        const last7 = getLastNDays(7);
        const weekStart = last7[0];
        return get().dailyStats.filter((s) => s.date >= weekStart);
      },

      calculateLevel: () => {
        const { xp } = get();
        const { level, xpForNextLevel } = calculateLevelFromXP(xp);
        return { level, xp, xpForNextLevel };
      },

      resetStats: () => {
        set({
          totalSessions: 0,
          totalFocusTime: 0,
          currentStreak: 0,
          bestStreak: 0,
          level: 1,
          xp: 0,
          lastSessionDate: "",
          dailyStats: [],
        });
      },
    }),
    {
      name: STATS_STORAGE_KEYS.STATS,
    },
  ),
);
