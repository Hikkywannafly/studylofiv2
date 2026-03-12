"use client";

import {
  BookOpen,
  Calendar,
  Clock,
  Flame,
  Lightbulb,
  Star,
  Target,
  Trophy,
  Zap,
} from "lucide-react";
import { useMemo, useState } from "react";
import {
  Bar,
  Cell,
  Pie,
  PieChart,
  BarChart as RechartsBarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from "recharts";
import { GlassPanel } from "@/components/primitives";
import { Modal } from "@/components/studylofi/modal";
import { LEVEL_THRESHOLDS } from "@/features/stats/constants";
import { useStatsStore } from "@/features/stats/hooks/use-stats-store";
import type { DailyStats } from "@/features/stats/types";
import { useUIStore } from "@/hooks/use-ui-store";
import { getLastNDays, getLocalDateString } from "@/lib/timezone";

// ── Helpers ──────────────────────────────────────────────────

function formatMinutes(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

function formatDay(dateStr: string): string {
  const date = new Date(`${dateStr}T00:00:00`);
  return date.toLocaleDateString("en", { weekday: "short" });
}

type StatsTab = "overview" | "weekly" | "insights" | "history";

const TABS: { id: StatsTab; label: string; icon: React.ReactNode }[] = [
  { id: "overview", label: "Overview", icon: <Star className="size-3.5" /> },
  {
    id: "weekly",
    label: "Weekly",
    icon: <BarChartIcon className="size-3.5" />,
  },
  {
    id: "insights",
    label: "Insights",
    icon: <Lightbulb className="size-3.5" />,
  },
  {
    id: "history",
    label: "History",
    icon: <Calendar className="size-3.5" />,
  },
];

// Simple bar chart icon for tabs
function BarChartIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M3 3v16a2 2 0 0 0 2 2h16" />
      <path d="M7 16h.01" />
      <path d="M11 12h.01" />
      <path d="M15 8h.01" />
      <path d="M19 4h.01" />
    </svg>
  );
}

// ── Custom Tooltip ───────────────────────────────────────────

function ChartTooltipContent({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ value: number }>;
  label?: string;
}) {
  if (!(active && payload?.length)) return null;
  return (
    <div className="rounded-lg bg-black/90 px-3 py-2 text-white text-xs shadow-lg backdrop-blur-md">
      <p className="text-white/60">{label}</p>
      <p className="font-semibold">{formatMinutes(payload[0].value)}</p>
    </div>
  );
}

// ── Main Component ───────────────────────────────────────────

export function StatsPanel() {
  const { isStatsModalOpen, toggleStatsModal } = useUIStore();
  const {
    totalSessions,
    totalFocusTime,
    currentStreak,
    bestStreak,
    calculateLevel,
    getTodayStats,
    getWeekStats,
    dailyStats,
  } = useStatsStore();

  const [activeTab, setActiveTab] = useState<StatsTab>("overview");

  const { level, xp, xpForNextLevel } = calculateLevel();
  const levelInfo =
    LEVEL_THRESHOLDS.find((t) => t.level === level) ?? LEVEL_THRESHOLDS[0];
  const nextLevelInfo = LEVEL_THRESHOLDS.find((t) => t.level === level + 1);

  const currentLevelXp = levelInfo.xp;
  const xpInLevel = xp - currentLevelXp;
  const xpNeeded = xpForNextLevel - currentLevelXp;
  const progressPercent = nextLevelInfo
    ? Math.min(100, Math.round((xpInLevel / xpNeeded) * 100))
    : 100;

  return (
    <Modal
      isOpen={isStatsModalOpen}
      onClose={toggleStatsModal}
      title="Statistics"
      description="Your study progress and achievements"
      maxWidth="2xl"
    >
      <div className="space-y-4">
        {/* Level Card — always visible */}
        <LevelCard
          level={level}
          levelTitle={levelInfo.title}
          nextLevelTitle={nextLevelInfo?.title}
          xpInLevel={xpInLevel}
          xpNeeded={xpNeeded}
          progressPercent={progressPercent}
          isMaxLevel={!nextLevelInfo}
        />

        {/* Tab Navigation */}
        <div className="flex gap-1 rounded-xl bg-white/5 p-1">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 font-medium text-xs transition-all duration-200 ${
                activeTab === tab.id
                  ? "bg-white/15 text-white"
                  : "text-white/50 hover:text-white/70"
              }`}
            >
              {tab.icon}
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {activeTab === "overview" && (
          <OverviewTab
            totalSessions={totalSessions}
            totalFocusTime={totalFocusTime}
            currentStreak={currentStreak}
            bestStreak={bestStreak}
            todayStats={getTodayStats()}
          />
        )}
        {activeTab === "weekly" && <WeeklyTab weekStats={getWeekStats()} />}
        {activeTab === "insights" && (
          <InsightsTab
            dailyStats={dailyStats}
            totalSessions={totalSessions}
            totalFocusTime={totalFocusTime}
          />
        )}
        {activeTab === "history" && <HistoryTab dailyStats={dailyStats} />}
      </div>
    </Modal>
  );
}

// ── Level Card ───────────────────────────────────────────────

function LevelCard({
  level,
  levelTitle,
  nextLevelTitle,
  xpInLevel,
  xpNeeded,
  progressPercent,
  isMaxLevel,
}: {
  level: number;
  levelTitle: string;
  nextLevelTitle?: string;
  xpInLevel: number;
  xpNeeded: number;
  progressPercent: number;
  isMaxLevel: boolean;
}) {
  return (
    <GlassPanel
      variant="elevated"
      padding="lg"
      className="flex items-center gap-4"
    >
      <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-white/10 font-bold text-3xl text-white">
        {level}
      </div>
      <div className="flex-1">
        <div className="flex items-center justify-between">
          <span className="font-semibold text-white">{levelTitle}</span>
          <span className="text-sm text-white/50">
            {isMaxLevel ? "Max Level" : `${xpInLevel} / ${xpNeeded} XP`}
          </span>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-white/70 transition-all duration-500"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        <div className="mt-1 text-white/40 text-xs">
          {isMaxLevel
            ? "You've reached the highest level!"
            : `Next: ${nextLevelTitle} (Level ${level + 1})`}
        </div>
      </div>
    </GlassPanel>
  );
}

// ── Overview Tab ─────────────────────────────────────────────

function OverviewTab({
  totalSessions,
  totalFocusTime,
  currentStreak,
  bestStreak,
  todayStats,
}: {
  totalSessions: number;
  totalFocusTime: number;
  currentStreak: number;
  bestStreak: number;
  todayStats: DailyStats | undefined;
}) {
  return (
    <div className="space-y-3">
      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {(
          [
            {
              icon: <Target className="size-4 text-white/60" />,
              label: "Sessions",
              value: totalSessions.toString(),
            },
            {
              icon: <Zap className="size-4 text-white/60" />,
              label: "Focus Time",
              value: formatMinutes(totalFocusTime),
            },
            {
              icon: <Flame className="size-4 text-orange-400" />,
              label: "Streak",
              value: `${currentStreak}d`,
            },
            {
              icon: <Trophy className="size-4 text-yellow-400" />,
              label: "Best Streak",
              value: `${bestStreak}d`,
            },
          ] as const
        ).map(({ icon, label, value }) => (
          <GlassPanel key={label} padding="md" className="text-center">
            <div className="mb-1 flex items-center justify-center gap-1.5">
              {icon}
              <span className="text-white/50 text-xs">{label}</span>
            </div>
            <div className="font-bold text-lg text-white">{value}</div>
          </GlassPanel>
        ))}
      </div>

      {/* Today */}
      <GlassPanel padding="md">
        <div className="mb-3 flex items-center gap-2">
          <Star className="size-4 text-white/60" />
          <span className="font-medium text-sm text-white">Today</span>
        </div>
        {todayStats ? (
          <div className="grid grid-cols-3 gap-3 text-center">
            <div>
              <div className="font-semibold text-white">
                {todayStats.totalSessions}
              </div>
              <div className="text-white/40 text-xs">Sessions</div>
            </div>
            <div>
              <div className="font-semibold text-white">
                {formatMinutes(todayStats.totalFocusMinutes)}
              </div>
              <div className="text-white/40 text-xs">Focus</div>
            </div>
            <div>
              <div className="font-semibold text-white">
                {formatMinutes(todayStats.totalBreakMinutes)}
              </div>
              <div className="text-white/40 text-xs">Break</div>
            </div>
          </div>
        ) : (
          <p className="text-center text-sm text-white/40">
            No sessions yet today — start a focus session!
          </p>
        )}
      </GlassPanel>
    </div>
  );
}

// ── Weekly Tab ───────────────────────────────────────────────

function WeeklyTab({ weekStats }: { weekStats: DailyStats[] }) {
  const last7Days = useMemo(() => {
    const today = getLocalDateString();
    return getLastNDays(7).map((dateStr) => {
      const found = weekStats.find((s) => s.date === dateStr);
      return {
        date: dateStr,
        day: formatDay(dateStr),
        minutes: found?.totalFocusMinutes ?? 0,
        sessions: found?.totalSessions ?? 0,
        isToday: dateStr === today,
      };
    });
  }, [weekStats]);

  const weekTotal = last7Days.reduce((sum, d) => sum + d.minutes, 0);
  const weekSessions = last7Days.reduce((sum, d) => sum + d.sessions, 0);
  const avgPerDay = last7Days.length > 0 ? Math.round(weekTotal / 7) : 0;

  return (
    <div className="space-y-3">
      {/* Summary */}
      <div className="grid grid-cols-3 gap-3">
        <GlassPanel padding="md" className="text-center">
          <div className="font-bold text-lg text-white">
            {formatMinutes(weekTotal)}
          </div>
          <div className="text-white/40 text-xs">Total Focus</div>
        </GlassPanel>
        <GlassPanel padding="md" className="text-center">
          <div className="font-bold text-lg text-white">{weekSessions}</div>
          <div className="text-white/40 text-xs">Sessions</div>
        </GlassPanel>
        <GlassPanel padding="md" className="text-center">
          <div className="font-bold text-lg text-white">
            {formatMinutes(avgPerDay)}
          </div>
          <div className="text-white/40 text-xs">Avg / Day</div>
        </GlassPanel>
      </div>

      {/* Bar Chart */}
      <GlassPanel padding="md">
        <div className="mb-3 flex items-center justify-between">
          <span className="font-medium text-sm text-white">This Week</span>
          <span className="text-white/40 text-xs">
            {formatMinutes(weekTotal)} total
          </span>
        </div>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <RechartsBarChart
              data={last7Days}
              margin={{ top: 8, right: 0, left: 0, bottom: 0 }}
            >
              <XAxis
                dataKey="day"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 11 }}
              />
              <Tooltip
                content={<ChartTooltipContent />}
                cursor={{ fill: "rgba(255,255,255,0.05)" }}
              />
              <Bar dataKey="minutes" radius={[6, 6, 0, 0]} maxBarSize={40}>
                {last7Days.map((entry) => (
                  <Cell
                    key={entry.date}
                    fill={
                      entry.isToday
                        ? "rgba(255,255,255,0.7)"
                        : "rgba(255,255,255,0.25)"
                    }
                  />
                ))}
              </Bar>
            </RechartsBarChart>
          </ResponsiveContainer>
        </div>
      </GlassPanel>
    </div>
  );
}

// ── Insights Tab ─────────────────────────────────────────────

function InsightsTab({
  dailyStats,
  totalSessions,
  totalFocusTime,
}: {
  dailyStats: DailyStats[];
  totalSessions: number;
  totalFocusTime: number;
}) {
  const insights = useMemo(() => {
    // Average session length
    const avgSessionLen =
      totalSessions > 0 ? Math.round(totalFocusTime / totalSessions) : 0;

    // Most productive day of week
    const dayTotals: Record<string, number> = {};
    for (const stat of dailyStats) {
      const dayName = formatDay(stat.date);
      dayTotals[dayName] = (dayTotals[dayName] ?? 0) + stat.totalFocusMinutes;
    }
    const bestDay =
      Object.entries(dayTotals).sort(([, a], [, b]) => b - a)[0]?.[0] ?? "N/A";

    // Tag breakdown (aggregate all time)
    const tagMap = new Map<string, { color: string; minutes: number }>();
    for (const stat of dailyStats) {
      for (const tag of stat.tagBreakdown ?? []) {
        const existing = tagMap.get(tag.tagName);
        if (existing) {
          existing.minutes += tag.focusMinutes;
        } else {
          tagMap.set(tag.tagName, {
            color: tag.tagColor,
            minutes: tag.focusMinutes,
          });
        }
      }
    }
    const tagBreakdown = [...tagMap.entries()]
      .map(([name, { color, minutes }]) => ({ name, color, minutes }))
      .sort((a, b) => b.minutes - a.minutes);

    // Active days count
    const activeDays = dailyStats.filter((s) => s.totalFocusMinutes > 0).length;

    return { avgSessionLen, bestDay, tagBreakdown, activeDays };
  }, [dailyStats, totalSessions, totalFocusTime]);

  return (
    <div className="space-y-3">
      {/* Quick Insights Grid */}
      <div className="grid grid-cols-2 gap-3">
        <GlassPanel padding="md" className="text-center">
          <Clock className="mx-auto mb-1 size-4 text-white/50" />
          <div className="font-bold text-lg text-white">
            {formatMinutes(insights.avgSessionLen)}
          </div>
          <div className="text-white/40 text-xs">Avg Session</div>
        </GlassPanel>
        <GlassPanel padding="md" className="text-center">
          <BookOpen className="mx-auto mb-1 size-4 text-white/50" />
          <div className="font-bold text-lg text-white">{insights.bestDay}</div>
          <div className="text-white/40 text-xs">Best Day</div>
        </GlassPanel>
        <GlassPanel padding="md" className="text-center">
          <Calendar className="mx-auto mb-1 size-4 text-white/50" />
          <div className="font-bold text-lg text-white">
            {insights.activeDays}
          </div>
          <div className="text-white/40 text-xs">Active Days</div>
        </GlassPanel>
        <GlassPanel padding="md" className="text-center">
          <Target className="mx-auto mb-1 size-4 text-white/50" />
          <div className="font-bold text-lg text-white">{totalSessions}</div>
          <div className="text-white/40 text-xs">Total Sessions</div>
        </GlassPanel>
      </div>

      {/* Tag Breakdown */}
      {insights.tagBreakdown.length > 0 && (
        <GlassPanel padding="md">
          <div className="mb-3 flex items-center gap-2">
            <Lightbulb className="size-4 text-white/60" />
            <span className="font-medium text-sm text-white">
              Focus by Subject
            </span>
          </div>

          <div className="flex gap-4">
            {/* Pie chart */}
            <div className="size-28 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={insights.tagBreakdown}
                    dataKey="minutes"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={28}
                    outerRadius={50}
                    strokeWidth={0}
                  >
                    {insights.tagBreakdown.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Legend */}
            <div className="flex flex-1 flex-col justify-center gap-2">
              {insights.tagBreakdown.slice(0, 5).map((tag) => (
                <div key={tag.name} className="flex items-center gap-2">
                  <div
                    className="size-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: tag.color }}
                  />
                  <span className="flex-1 truncate text-sm text-white/80">
                    {tag.name}
                  </span>
                  <span className="font-mono text-white/50 text-xs">
                    {formatMinutes(tag.minutes)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </GlassPanel>
      )}

      {insights.tagBreakdown.length === 0 && (
        <GlassPanel padding="md">
          <p className="text-center text-sm text-white/40">
            Tag your focus sessions to see subject breakdown here.
          </p>
        </GlassPanel>
      )}
    </div>
  );
}

// ── History Tab (Calendar Heatmap) ───────────────────────────

function HistoryTab({ dailyStats }: { dailyStats: DailyStats[] }) {
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  // Build 28-day (4 weeks) heatmap
  const heatmapData = useMemo(() => {
    const days = getLastNDays(28);
    const statsMap = new Map(dailyStats.map((s) => [s.date, s]));
    const maxMinutes = Math.max(
      ...dailyStats.map((s) => s.totalFocusMinutes),
      1,
    );

    return days.map((date) => {
      const stat = statsMap.get(date);
      const minutes = stat?.totalFocusMinutes ?? 0;
      const intensity = Math.min(1, minutes / Math.max(maxMinutes, 30));
      return { date, minutes, intensity, stat };
    });
  }, [dailyStats]);

  const selectedStat = selectedDate
    ? heatmapData.find((d) => d.date === selectedDate)
    : null;

  const today = getLocalDateString();

  return (
    <div className="space-y-3">
      {/* Heatmap Grid */}
      <GlassPanel padding="md">
        <div className="mb-3 flex items-center gap-2">
          <Calendar className="size-4 text-white/60" />
          <span className="font-medium text-sm text-white">Last 4 Weeks</span>
        </div>
        <div className="grid grid-cols-7 gap-1.5">
          {/* Day labels */}
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
            <div key={d} className="text-center text-[10px] text-white/30">
              {d}
            </div>
          ))}

          {/* Align first cell to correct day of week */}
          {(() => {
            const firstDate = heatmapData[0]?.date;
            if (!firstDate) return null;
            const dayOfWeek = new Date(`${firstDate}T00:00:00`).getDay();
            // Convert Sunday=0 to Monday-first: Mon=0...Sun=6
            const offset = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
            return Array.from({ length: offset }, (_, i) => (
              <div key={`empty-${i}`} />
            ));
          })()}

          {heatmapData.map(({ date, intensity }) => (
            <button
              key={date}
              type="button"
              onClick={() =>
                setSelectedDate(selectedDate === date ? null : date)
              }
              className={`aspect-square rounded-sm transition-all duration-150 ${
                date === today ? "ring-1 ring-white/40" : ""
              } ${selectedDate === date ? "ring-1 ring-white/60" : ""}`}
              style={{
                backgroundColor:
                  intensity > 0
                    ? `rgba(255,255,255,${0.08 + intensity * 0.52})`
                    : "rgba(255,255,255,0.05)",
              }}
              title={`${date}: ${Math.round(intensity * 100)}%`}
            />
          ))}
        </div>

        {/* Intensity legend */}
        <div className="mt-3 flex items-center justify-end gap-1.5">
          <span className="text-[10px] text-white/30">Less</span>
          {[0, 0.15, 0.3, 0.5, 0.8].map((v) => (
            <div
              key={v}
              className="size-3 rounded-sm"
              style={{
                backgroundColor:
                  v > 0
                    ? `rgba(255,255,255,${0.08 + v * 0.52})`
                    : "rgba(255,255,255,0.05)",
              }}
            />
          ))}
          <span className="text-[10px] text-white/30">More</span>
        </div>
      </GlassPanel>

      {/* Selected Day Detail */}
      {selectedStat?.stat && (
        <GlassPanel padding="md">
          <div className="mb-2 font-medium text-sm text-white">
            {new Date(`${selectedStat.date}T00:00:00`).toLocaleDateString(
              "en",
              {
                weekday: "long",
                month: "short",
                day: "numeric",
              },
            )}
          </div>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div>
              <div className="font-semibold text-white">
                {selectedStat.stat.totalSessions}
              </div>
              <div className="text-white/40 text-xs">Sessions</div>
            </div>
            <div>
              <div className="font-semibold text-white">
                {formatMinutes(selectedStat.stat.totalFocusMinutes)}
              </div>
              <div className="text-white/40 text-xs">Focus</div>
            </div>
            <div>
              <div className="font-semibold text-white">
                {formatMinutes(selectedStat.stat.totalBreakMinutes)}
              </div>
              <div className="text-white/40 text-xs">Break</div>
            </div>
          </div>
          {/* Tag breakdown for the day */}
          {selectedStat.stat.tagBreakdown?.length > 0 && (
            <div className="mt-3 space-y-1.5 border-white/10 border-t pt-3">
              {selectedStat.stat.tagBreakdown.map((tag) => (
                <div key={tag.tagName} className="flex items-center gap-2">
                  <div
                    className="size-2 shrink-0 rounded-full"
                    style={{ backgroundColor: tag.tagColor }}
                  />
                  <span className="flex-1 text-sm text-white/70">
                    {tag.tagName}
                  </span>
                  <span className="font-mono text-white/50 text-xs">
                    {formatMinutes(tag.focusMinutes)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </GlassPanel>
      )}

      {!selectedStat?.stat && (
        <p className="text-center text-sm text-white/30">
          Click a day to see details
        </p>
      )}
    </div>
  );
}
