"use client";

import {
  Clock,
  Crown,
  Flame,
  Loader2,
  Medal,
  Target,
  Trophy,
} from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { Modal } from "@/components/studylofi/modal";
import { LEVEL_THRESHOLDS } from "@/features/stats/constants";
import { useLeaderboardQuery } from "@/hooks/queries/use-leaderboard-query";
import { useAuthStore } from "@/hooks/use-auth-store";
import { useUIStore } from "@/hooks/use-ui-store";
import { cn } from "@/lib/utils";
import type { LeaderboardEntry, LeaderboardTab } from "../types";

// ── Helpers ──────────────────────────────────────────────────

function formatMinutes(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

function getLevelTitle(level: number): string {
  const entry = LEVEL_THRESHOLDS.find((t) => t.level === level);
  return entry?.title ?? "Seedling";
}

// ── Tabs ─────────────────────────────────────────────────────

const TABS: { id: LeaderboardTab; label: string }[] = [
  { id: "today", label: "Today" },
  { id: "weekly", label: "This Week" },
  { id: "allTime", label: "All Time" },
  { id: "friends", label: "Friends" },
];

// ── Avatar ────────────────────────────────────────────────────

function Avatar({
  avatarUrl,
  displayName,
  size,
}: {
  avatarUrl?: string | null;
  displayName: string;
  size: number;
}) {
  if (avatarUrl) {
    return (
      <Image
        src={avatarUrl}
        alt={displayName}
        width={size}
        height={size}
        className="rounded-full object-cover"
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <div
      className="flex items-center justify-center rounded-full bg-white/15 font-semibold text-white"
      style={{ width: size, height: size, fontSize: size * 0.38 }}
    >
      {displayName.charAt(0).toUpperCase()}
    </div>
  );
}

// ── Row ──────────────────────────────────────────────────────

const RANK_COLOR: Record<number, string> = {
  1: "text-yellow-400",
  2: "text-white/50",
  3: "text-amber-500/80",
};

function RankBadge({ rank }: { rank: number }) {
  if (rank === 1) return <Crown className="size-4 text-yellow-400" />;
  if (rank === 2 || rank === 3)
    return <Medal className={`size-4 ${RANK_COLOR[rank]}`} />;
  return <span className="font-bold text-sm text-white/30">{rank}</span>;
}

function LeaderboardRow({
  entry,
  isMe,
}: {
  entry: LeaderboardEntry;
  isMe: boolean;
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 px-4 py-3 transition-colors",
        isMe ? "bg-white/8" : "hover:bg-white/5",
      )}
    >
      {/* Rank */}
      <div className="flex w-7 shrink-0 items-center justify-center">
        <RankBadge rank={entry.rank} />
      </div>

      {/* Avatar */}
      <Avatar
        avatarUrl={entry.avatarUrl}
        displayName={entry.displayName}
        size={34}
      />

      {/* Name + level */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <span
            className={cn(
              "truncate text-sm",
              isMe ? "font-semibold text-white" : "font-medium text-white/90",
            )}
          >
            {entry.displayName}
          </span>
          {isMe && (
            <span className="shrink-0 rounded bg-white/15 px-1 py-0.5 font-medium text-[9px] text-white/50 uppercase tracking-wide">
              you
            </span>
          )}
        </div>
        <p className="text-white/40 text-xs">
          Lv.{entry.level} · {getLevelTitle(entry.level)}
        </p>
      </div>

      {/* Stats */}
      <div className="shrink-0 text-right">
        <div className="flex items-center justify-end gap-1 font-semibold text-sm text-white">
          <Clock className="size-3 text-white/40" />
          {formatMinutes(entry.totalMinutes)}
        </div>
        <div className="flex items-center justify-end gap-2 text-white/40 text-xs">
          <span className="flex items-center gap-0.5">
            <Target className="size-2.5" />
            {entry.totalSessions}
          </span>
          {entry.streak > 0 && (
            <span className="flex items-center gap-0.5">
              <Flame className="size-2.5 text-orange-400/70" />
              {entry.streak}d
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Panel ────────────────────────────────────────────────────

export function LeaderboardPanel() {
  const isLeaderboardOpen = useUIStore((s) => s.isLeaderboardOpen);
  const toggleLeaderboard = useUIStore((s) => s.toggleLeaderboard);
  const userId = useAuthStore((s) => s.user?.id);

  const [activeTab, setActiveTab] = useState<LeaderboardTab>("today");

  const { data: entries = [], isLoading } = useLeaderboardQuery(
    activeTab,
    isLeaderboardOpen,
  );

  return (
    <Modal
      isOpen={isLeaderboardOpen}
      onClose={toggleLeaderboard}
      title="Leaderboard"
      description="See how you rank among other learners."
      maxWidth="2xl"
    >
      <div className="space-y-4">
        {/* Tabs */}
        <div className="flex gap-5">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "font-semibold text-base transition-colors",
                activeTab === tab.id
                  ? "text-white underline decoration-2 underline-offset-4"
                  : "text-white/40 hover:text-white/70",
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Table */}
        <div className="scrollbar-thin scrollbar-track-transparent scrollbar-thumb-white/20 hover:scrollbar-thumb-white/30 h-[480px] overflow-y-auto">
          {isLoading ? (
            <div className="flex h-full items-center justify-center">
              <Loader2 className="size-5 animate-spin text-white/40" />
            </div>
          ) : entries.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-3">
              <Trophy className="size-9 text-white/15" />
              <p className="text-sm text-white/40">
                {activeTab === "friends"
                  ? "Add friends to see their progress here."
                  : "No data yet. Start studying to appear!"}
              </p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl bg-white/5">
              {/* Header */}
              <div className="flex items-center gap-3 border-white/8 border-b px-4 py-2 text-white/30 text-xs">
                <div className="w-7 shrink-0 text-center">#</div>
                <div className="w-[34px] shrink-0" />
                <div className="flex-1">User</div>
                <div className="shrink-0">Focus</div>
              </div>

              {/* Rows */}
              <div className="divide-y divide-white/5">
                {entries.map((entry) => (
                  <LeaderboardRow
                    key={entry.userId}
                    entry={entry}
                    isMe={entry.userId === userId}
                  />
                ))}
              </div>

              {/* Not ranked yet */}
              {userId && !entries.some((e) => e.userId === userId) && (
                <div className="border-white/5 border-t px-4 py-4 text-center text-sm text-white/30">
                  You haven&apos;t ranked yet — start a focus session!
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
