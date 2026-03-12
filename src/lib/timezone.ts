/**
 * Timezone-aware date utilities.
 *
 * All daily boundary calculations (streak, daily stats, leaderboard "today")
 * MUST use these helpers instead of raw `toISOString()`.
 */

/** Detect the browser's IANA timezone (e.g. "Asia/Ho_Chi_Minh"). */
function detectBrowserTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch {
    return "UTC";
  }
}

/**
 * Get the active timezone.
 * Uses browser detection. Can be extended to read from user profile.
 */
export function getUserTimezone(): string {
  return detectBrowserTimezone();
}

/**
 * Return a date string as "YYYY-MM-DD" in the given timezone.
 */
export function getLocalDateString(timezone?: string, date?: Date): string {
  const tz = timezone || getUserTimezone();
  const d = date ?? new Date();
  return d.toLocaleDateString("sv-SE", { timeZone: tz });
}

/** Check whether `dateStr` ("YYYY-MM-DD") is today in the given timezone. */
export function isToday(dateStr: string, timezone?: string): boolean {
  return dateStr === getLocalDateString(timezone);
}

/** Check whether `dateStr` is yesterday in the given timezone. */
export function isYesterday(dateStr: string, timezone?: string): boolean {
  const tz = timezone || getUserTimezone();
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return dateStr === getLocalDateString(tz, yesterday);
}

/**
 * Return the last `n` days as "YYYY-MM-DD" strings (oldest → newest).
 */
export function getLastNDays(n: number, timezone?: string): string[] {
  const tz = timezone || getUserTimezone();
  const days: string[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(getLocalDateString(tz, d));
  }
  return days;
}
