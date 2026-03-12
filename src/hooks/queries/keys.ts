import type { LeaderboardTab } from "@/features/leaderboard/types";

export const queryKeys = {
  // ── Leaderboard ────────────────────────────────────────────
  leaderboard: {
    all: ["leaderboard"] as const,
    tab: (tab: LeaderboardTab) => ["leaderboard", tab] as const,
  },

  // ── Rooms ──────────────────────────────────────────────────
  rooms: {
    all: ["rooms"] as const,
    list: () => ["rooms", "list"] as const,
    members: (roomId: string) => ["rooms", roomId, "members"] as const,
    messages: (roomId: string) => ["rooms", roomId, "messages"] as const,
  },

  // ── Profile ────────────────────────────────────────────────
  profile: {
    all: ["profile"] as const,
    detail: (userId: string) => ["profile", userId] as const,
  },

  // ── Tasks ──────────────────────────────────────────────────
  tasks: {
    all: ["tasks"] as const,
    list: (userId: string) => ["tasks", userId] as const,
  },

  // ── Settings ───────────────────────────────────────────────
  settings: {
    all: ["settings"] as const,
    user: (userId: string) => ["settings", userId] as const,
  },

  // ── Stats ──────────────────────────────────────────────────
  stats: {
    all: ["stats"] as const,
    user: (userId: string) => ["stats", userId] as const,
  },

  // ── Soundscape Presets ─────────────────────────────────────
  presets: {
    all: ["presets"] as const,
    list: (userId: string) => ["presets", userId] as const,
  },

  // ── Music History ──────────────────────────────────────────
  musicHistory: {
    all: ["musicHistory"] as const,
    list: (userId: string) => ["musicHistory", userId] as const,
  },
};
