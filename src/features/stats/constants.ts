// ── XP Formula ──────────────────────────────────────────────
export const XP_PER_FOCUS_MINUTE = 1;

/** Bonus XP awarded for completing a full session (non-interrupted). */
export const COMPLETION_BONUS_XP = 5;

/**
 * Streak-based XP multiplier.
 * If the user's current streak is >= the threshold, their earned XP is
 * multiplied by (1 + bonus). Entries are checked highest-first.
 */
export const STREAK_BONUS_TIERS = [
  { minStreak: 7, bonus: 0.2 }, // +20% XP
  { minStreak: 3, bonus: 0.1 }, // +10% XP
] as const;

// ── Level System (15 levels) ────────────────────────────────
export const LEVEL_THRESHOLDS = [
  { level: 1, xp: 0, title: "Seedling", titleVi: "Mầm non" },
  { level: 2, xp: 50, title: "Curious Mind", titleVi: "Tò mò" },
  { level: 3, xp: 150, title: "Page Turner", titleVi: "Mọt sách" },
  { level: 4, xp: 300, title: "Night Owl", titleVi: "Cú đêm" },
  { level: 5, xp: 500, title: "Apprentice", titleVi: "Học trò" },
  { level: 6, xp: 800, title: "Bookworm", titleVi: "Sâu sách" },
  { level: 7, xp: 1200, title: "Scholar", titleVi: "Học giả" },
  { level: 8, xp: 1800, title: "Deep Thinker", titleVi: "Nhà tư duy" },
  { level: 9, xp: 2500, title: "Knowledge Seeker", titleVi: "Cầu tri" },
  { level: 10, xp: 3500, title: "Sage", titleVi: "Hiền triết" },
  { level: 11, xp: 5000, title: "Grandmaster", titleVi: "Đại sư" },
  { level: 12, xp: 7000, title: "Enlightened", titleVi: "Giác ngộ" },
  { level: 13, xp: 10000, title: "Transcendent", titleVi: "Siêu việt" },
  {
    level: 14,
    xp: 15000,
    title: "Legendary",
    titleVi: "Huyền thoại",
  },
  {
    level: 15,
    xp: 25000,
    title: "Eternal Flame",
    titleVi: "Ngọn lửa vĩnh cửu",
  },
] as const;

export const MAX_LEVEL = LEVEL_THRESHOLDS[LEVEL_THRESHOLDS.length - 1].level;

// ── Local Storage Keys ──────────────────────────────────────
export const STATS_STORAGE_KEYS = {
  STATS: "studylofi_stats",
} as const;
