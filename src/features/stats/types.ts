import type { TimerMode } from "../timer/types";

// Statistics Types
export interface PomodoroSession {
  id: string;
  mode: TimerMode;
  duration: number; // minutes
  taskId?: string;
  tagName?: string;
  tagColor?: string;
  startedAt: Date;
  completedAt: Date;
  interrupted: boolean;
}

export interface TagBreakdownEntry {
  tagName: string;
  tagColor: string;
  focusMinutes: number;
}

export interface DailyStats {
  date: string; // YYYY-MM-DD
  totalSessions: number;
  totalFocusMinutes: number;
  totalBreakMinutes: number;
  completedTasks: number;
  tagBreakdown: TagBreakdownEntry[];
}

export interface UserStats {
  totalSessions: number;
  totalFocusTime: number; // minutes
  currentStreak: number; // days
  bestStreak: number;
  level: number;
  xp: number;
  lastSessionDate: string; // YYYY-MM-DD (timezone-aware)
  dailyStats: DailyStats[];
}
