export interface LeaderboardEntry {
  userId: string;
  displayName: string;
  avatarUrl: string | null;
  totalMinutes: number;
  totalSessions: number;
  level: number;
  streak: number;
  rank: number;
}

export type LeaderboardTab = "today" | "weekly" | "allTime" | "friends";
