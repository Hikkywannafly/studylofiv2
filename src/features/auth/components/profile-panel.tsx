"use client";

import {
  Calendar,
  Camera,
  Check,
  Clock,
  Flame,
  Loader2,
  MapPin,
  Pencil,
  Target,
  Trophy,
  User,
  X,
} from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { GlassPanel } from "@/components/primitives";
import { Modal } from "@/components/studylofi/modal";
import { LEVEL_THRESHOLDS } from "@/features/stats/constants";
import { useStatsStore } from "@/features/stats/hooks/use-stats-store";
import type { DailyStats } from "@/features/stats/types";
import {
  useUpdateProfileMutation,
  useUploadAvatarMutation,
} from "@/hooks/queries/use-profile-query";
import { useAuthStore } from "@/hooks/use-auth-store";
import { useUIStore } from "@/hooks/use-ui-store";
import { getLastNDays, getLocalDateString } from "@/lib/timezone";

// ── Helpers ──────────────────────────────────────────────────

function formatMinutes(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

function getLevelTitle(level: number): string {
  return LEVEL_THRESHOLDS.find((t) => t.level === level)?.title ?? "Seedling";
}

// ── Avatar Upload ────────────────────────────────────────────

function ProfileAvatar({
  avatarUrl,
  nickname,
  isEditing,
  onUpload,
  isUploading,
}: {
  avatarUrl: string | null;
  nickname: string;
  isEditing: boolean;
  onUpload: (file: File) => void;
  isUploading: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="relative">
      <div className="size-20 overflow-hidden rounded-full bg-white/15">
        {avatarUrl ? (
          <Image
            src={avatarUrl}
            alt={nickname}
            width={80}
            height={80}
            className="size-full object-cover"
          />
        ) : (
          <div className="flex size-full items-center justify-center font-bold text-3xl text-white">
            {nickname.charAt(0).toUpperCase()}
          </div>
        )}
      </div>
      {isEditing && (
        <>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={isUploading}
            className="absolute right-0 bottom-0 flex size-7 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-sm transition-colors hover:bg-white/30"
          >
            {isUploading ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Camera className="size-3.5" />
            )}
          </button>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onUpload(file);
              e.target.value = "";
            }}
          />
        </>
      )}
    </div>
  );
}

// ── Heatmap ──────────────────────────────────────────────────

function ProfileHeatmap({ dailyStats }: { dailyStats: DailyStats[] }) {
  const heatmapData = useMemo(() => {
    const days = getLastNDays(56); // 8 weeks
    const statsMap = new Map(dailyStats.map((s) => [s.date, s]));
    const maxMinutes = Math.max(
      ...dailyStats.map((s) => s.totalFocusMinutes),
      1,
    );

    return days.map((date) => {
      const stat = statsMap.get(date);
      const minutes = stat?.totalFocusMinutes ?? 0;
      const intensity = Math.min(1, minutes / Math.max(maxMinutes, 30));
      return { date, minutes, intensity };
    });
  }, [dailyStats]);

  const today = getLocalDateString();

  return (
    <div>
      <div className="mb-2 flex items-center gap-2">
        <Calendar className="size-3.5 text-white/50" />
        <span className="font-medium text-white/60 text-xs">Last 8 Weeks</span>
      </div>
      <div className="grid grid-cols-14 gap-[3px]">
        {heatmapData.map(({ date, minutes, intensity }) => (
          <div
            key={date}
            className={`aspect-square rounded-[3px] ${
              date === today ? "ring-1 ring-white/40" : ""
            }`}
            style={{
              backgroundColor:
                intensity > 0
                  ? `rgba(255,255,255,${0.08 + intensity * 0.52})`
                  : "rgba(255,255,255,0.05)",
            }}
            title={`${date}: ${formatMinutes(minutes)}`}
          />
        ))}
      </div>
      <div className="mt-2 flex items-center justify-end gap-1">
        <span className="text-[9px] text-white/25">Less</span>
        {[0, 0.15, 0.35, 0.6, 0.9].map((v) => (
          <div
            key={v}
            className="size-2.5 rounded-[2px]"
            style={{
              backgroundColor:
                v > 0
                  ? `rgba(255,255,255,${0.08 + v * 0.52})`
                  : "rgba(255,255,255,0.05)",
            }}
          />
        ))}
        <span className="text-[9px] text-white/25">More</span>
      </div>
    </div>
  );
}

// ── Edit Form ────────────────────────────────────────────────

interface ProfileForm {
  nickname: string;
  bio: string;
  country: string;
}

// ── Main Component ───────────────────────────────────────────

export function ProfilePanel() {
  const { isProfileOpen, toggleProfile } = useUIStore();
  const { profile, user, setProfile } = useAuthStore();
  const {
    totalSessions,
    totalFocusTime,
    currentStreak,
    bestStreak,
    calculateLevel,
    dailyStats,
  } = useStatsStore();

  const updateProfileMutation = useUpdateProfileMutation();
  const uploadAvatarMutation = useUploadAvatarMutation();

  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState<ProfileForm>({
    nickname: "",
    bio: "",
    country: "",
  });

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

  // Sync form with profile when opening/profile changes
  useEffect(() => {
    if (profile) {
      setForm({
        nickname: profile.nickname ?? "",
        bio: profile.bio ?? "",
        country: profile.country ?? "",
      });
    }
  }, [profile]);

  // Reset edit state when closing
  useEffect(() => {
    if (!isProfileOpen) {
      setIsEditing(false);
    }
  }, [isProfileOpen]);

  const handleAvatarUpload = useCallback(
    (file: File) => {
      if (!user) return;
      if (file.size > 2 * 1024 * 1024) {
        toast.error("Image must be under 2MB");
        return;
      }

      uploadAvatarMutation.mutate(file, {
        onSuccess: (avatarUrl) => {
          if (profile) {
            setProfile({ ...profile, avatar_url: avatarUrl });
          }
          toast.success("Avatar updated");
        },
        onError: (err) => {
          console.error("Avatar upload failed:", err);
          toast.error("Failed to upload avatar");
        },
      });
    },
    [user, profile, setProfile, uploadAvatarMutation],
  );

  const handleSave = useCallback(() => {
    if (!(user && profile)) return;
    if (!form.nickname.trim()) {
      toast.error("Name cannot be empty");
      return;
    }

    const updates = {
      nickname: form.nickname.trim(),
      bio: form.bio.trim() || null,
      country: form.country.trim() || null,
    };

    updateProfileMutation.mutate(updates, {
      onSuccess: () => {
        setProfile({ ...profile, ...updates });
        setIsEditing(false);
        toast.success("Profile updated");
      },
      onError: (err) => {
        console.error("Profile update failed:", err);
        toast.error("Failed to save profile");
      },
    });
  }, [user, profile, form, setProfile, updateProfileMutation]);

  if (!profile) return null;

  const memberSince = new Date(profile.created_at).toLocaleDateString("en", {
    month: "short",
    year: "numeric",
  });

  return (
    <Modal
      isOpen={isProfileOpen}
      onClose={toggleProfile}
      title="Profile"
      maxWidth="2xl"
    >
      <div className="space-y-5">
        {/* ── Header: Avatar + Info ── */}
        <div className="flex items-start gap-5">
          <ProfileAvatar
            avatarUrl={profile.avatar_url}
            nickname={profile.nickname}
            isEditing={isEditing}
            onUpload={handleAvatarUpload}
            isUploading={uploadAvatarMutation.isPending}
          />

          <div className="min-w-0 flex-1">
            {isEditing ? (
              <div className="space-y-2.5">
                <label className="block">
                  <span className="mb-1 block text-white/40 text-xs">
                    Display Name
                  </span>
                  <input
                    type="text"
                    value={form.nickname}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, nickname: e.target.value }))
                    }
                    maxLength={30}
                    className="h-9 w-full rounded-lg border-0 bg-white/8 px-3 text-sm text-white placeholder:text-white/40 focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-white/40 text-xs">Bio</span>
                  <textarea
                    value={form.bio}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, bio: e.target.value }))
                    }
                    maxLength={160}
                    rows={2}
                    placeholder="Tell us about yourself..."
                    className="w-full resize-none rounded-lg border-0 bg-white/8 px-3 py-2 text-sm text-white placeholder:text-white/40 focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-white/40 text-xs">
                    Country
                  </span>
                  <div className="relative">
                    <MapPin className="-translate-y-1/2 absolute top-1/2 left-3 size-3.5 text-white/30" />
                    <input
                      type="text"
                      value={form.country}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, country: e.target.value }))
                      }
                      maxLength={60}
                      placeholder="e.g. Vietnam"
                      className="h-9 w-full rounded-lg border-0 bg-white/8 pr-3 pl-9 text-sm text-white placeholder:text-white/40 focus:outline-none"
                    />
                  </div>
                </label>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-2">
                  <h3 className="truncate font-bold text-lg text-white">
                    {profile.nickname}
                  </h3>
                  <span className="shrink-0 rounded-md bg-white/10 px-1.5 py-0.5 font-semibold text-[10px] text-white/50">
                    Lv.{level}
                  </span>
                </div>
                <p className="text-sm text-white/50">{getLevelTitle(level)}</p>
                {profile.bio && (
                  <p className="mt-1.5 text-sm text-white/70">{profile.bio}</p>
                )}
                <div className="mt-2 flex flex-wrap items-center gap-3 text-white/40 text-xs">
                  {profile.country && (
                    <span className="flex items-center gap-1">
                      <MapPin className="size-3" />
                      {profile.country}
                    </span>
                  )}
                  <span className="flex items-center gap-1">
                    <Calendar className="size-3" />
                    Joined {memberSince}
                  </span>
                  {profile.friend_code && (
                    <span className="flex items-center gap-1">
                      <User className="size-3" />
                      {profile.friend_code}
                    </span>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Edit / Save / Cancel buttons */}
          <div className="flex shrink-0 gap-1.5">
            {isEditing ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setIsEditing(false);
                    setForm({
                      nickname: profile.nickname ?? "",
                      bio: profile.bio ?? "",
                      country: profile.country ?? "",
                    });
                  }}
                  className="flex size-8 items-center justify-center rounded-lg bg-white/10 text-white/60 transition-colors hover:bg-white/15 hover:text-white"
                >
                  <X className="size-4" />
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={updateProfileMutation.isPending}
                  className="flex size-8 items-center justify-center rounded-lg bg-white/20 text-white transition-colors hover:bg-white/30 disabled:opacity-50"
                >
                  {updateProfileMutation.isPending ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Check className="size-4" />
                  )}
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="flex size-8 items-center justify-center rounded-lg bg-white/10 text-white/60 transition-colors hover:bg-white/15 hover:text-white"
              >
                <Pencil className="size-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* ── XP Progress Bar ── */}
        <GlassPanel padding="md">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-white">
              Level {level} — {levelInfo.title}
            </span>
            <span className="text-white/40">
              {nextLevelInfo ? `${xpInLevel} / ${xpNeeded} XP` : "Max Level"}
            </span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-white/60 transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          {nextLevelInfo && (
            <p className="mt-1 text-white/30 text-xs">
              Next: {nextLevelInfo.title}
            </p>
          )}
        </GlassPanel>

        {/* ── Stats Grid ── */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {(
            [
              {
                icon: <Target className="size-4 text-white/50" />,
                label: "Sessions",
                value: totalSessions.toString(),
              },
              {
                icon: <Clock className="size-4 text-white/50" />,
                label: "Focus Time",
                value: formatMinutes(totalFocusTime),
              },
              {
                icon: <Flame className="size-4 text-orange-400/80" />,
                label: "Streak",
                value: `${currentStreak}d`,
              },
              {
                icon: <Trophy className="size-4 text-yellow-400/80" />,
                label: "Best",
                value: `${bestStreak}d`,
              },
            ] as const
          ).map(({ icon, label, value }) => (
            <GlassPanel key={label} padding="sm" className="text-center">
              <div className="mb-0.5 flex items-center justify-center gap-1">
                {icon}
                <span className="text-white/40 text-xs">{label}</span>
              </div>
              <div className="font-bold text-white">{value}</div>
            </GlassPanel>
          ))}
        </div>

        {/* ── Heatmap ── */}
        <GlassPanel padding="md">
          <ProfileHeatmap dailyStats={dailyStats} />
        </GlassPanel>

        {/* ── Privacy ── */}
        <div className="flex items-center justify-between rounded-xl bg-white/5 px-4 py-3">
          <div className="flex items-center gap-2 text-sm text-white/60">
            <span>Public Profile</span>
          </div>
          <span className="text-sm text-white/40">
            {profile.is_public ? "Visible" : "Hidden"}
          </span>
        </div>
      </div>
    </Modal>
  );
}
