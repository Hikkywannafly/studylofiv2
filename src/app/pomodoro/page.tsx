"use client";

import { BarChart3, LogIn, Minimize, Trophy, Users } from "lucide-react";
import type * as React from "react";
import { useEffect, useState } from "react";
import { AnimatedClock } from "@/components/icons/animated-clock";
import { StreakFlame } from "@/components/icons/streak-flame";
import { GlassButton } from "@/components/primitives";
import {
  BetaHubPopup,
  ControlBar,
  DebugOverlay,
} from "@/components/studylofi";
import { AuthModal, ProfilePanel, UserMenu } from "@/features/auth";
import { LeaderboardPanel } from "@/features/leaderboard";
import { MusicPlayer, PersistentMediaPlayer } from "@/features/music";
import { RoomBrowser, RoomView } from "@/features/rooms";
import {
  BackgroundScene,
  EffectSelector,
  SceneSelector,
} from "@/features/scenes";
import { SoundscapeMixer } from "@/features/soundscape";
import { StatsPanel } from "@/features/stats";
import { useStatsStore } from "@/features/stats/hooks/use-stats-store";
import { TaskList } from "@/features/tasks";
import { TimerDisplay, TimerSettings } from "@/features/timer";
import { useTimerStore } from "@/features/timer/hooks/use-timer-store";
import { useAuthStore } from "@/hooks/use-auth-store";
import { useIdleHide } from "@/hooks/use-idle-hide";
import { useSupabaseHealth } from "@/hooks/use-supabase-health";
import { useSync } from "@/hooks/use-sync";
import { useUIStore } from "@/hooks/use-ui-store";

const MODE_EMOJI: Record<string, string> = {
  focus: "🍅",
  shortBreak: "☕",
  longBreak: "🌿",
};

function formatSeconds(s: number) {
  const m = Math.floor(s / 60)
    .toString()
    .padStart(2, "0");
  const sec = (s % 60).toString().padStart(2, "0");
  return `${m}:${sec}`;
}

function DocumentTitleUpdater() {
  const mode = useTimerStore((s) => s.mode);
  const timerState = useTimerStore((s) => s.timerState);
  const timeLeft = useTimerStore((s) => s.timeLeft);

  useEffect(() => {
    if (
      mode !== "clock" &&
      (timerState === "running" || timerState === "paused")
    ) {
      const emoji = MODE_EMOJI[mode] ?? "⏱";
      document.title = `${emoji} ${formatSeconds(timeLeft)} — StudyLofi`;
    } else {
      document.title = "StudyLofi";
    }
  }, [mode, timerState, timeLeft]);

  return null;
}

export default function StudyLofiPage() {
  const {
    isZenMode,
    isStatsModalOpen,
    isLeaderboardOpen,
    isRoomBrowserOpen,
    isAuthModalOpen,
    isFocusMode,
    toggleStatsModal,
    toggleLeaderboard,
    toggleRoomBrowser,
    toggleAuthModal,
    toggleZenMode,
    openAuthModal,
    setZenMode,
  } = useUIStore();
  const user = useAuthStore((s) => s.user);
  const isAuthLoading = useAuthStore((s) => s.isLoading);
  const mode = useTimerStore((s) => s.mode);
  const timerState = useTimerStore((s) => s.timerState);

  const isFocusActive =
    isFocusMode && timerState === "running" && mode !== "clock";

  const [focusBottomVisible, setFocusBottomVisible] = useState(false);
  const [focusTopVisible, setFocusTopVisible] = useState(false);
  const todayStats = useStatsStore((s) => s.getTodayStats());
  const currentStreak = useStatsStore((s) => s.currentStreak);
  const todayFocus = todayStats?.totalFocusMinutes ?? 0;

  const isIdle = useIdleHide(3000);

  // Recover from frozen Supabase client when tab is reactivated
  useSupabaseHealth();
  // Sync data with Supabase when logged in
  useSync();

  // Focus mode edge-proximity detection (100px threshold)
  useEffect(() => {
    if (!isFocusActive) {
      setFocusBottomVisible(false);
      setFocusTopVisible(false);
      return;
    }
    const EDGE = 100;
    const onMove = (e: MouseEvent) => {
      setFocusBottomVisible(window.innerHeight - e.clientY <= EDGE);
      setFocusTopVisible(e.clientY <= EDGE);
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, [isFocusActive]);

  const idleStyle = (): React.CSSProperties => ({
    opacity: isIdle ? 0 : 1,
    pointerEvents: isIdle ? "none" : "auto",
    transition: isIdle ? "opacity 1.2s ease-out" : "opacity 0.2s ease-in",
  });

  const focusStyle = (visible: boolean): React.CSSProperties =>
    isFocusActive
      ? {
          opacity: visible ? 1 : 0,
          pointerEvents: visible ? "auto" : "none",
          transition: visible ? "opacity 0.25s ease-in" : "opacity 1s ease-out",
        }
      : idleStyle();

  // Auto-open auth modal when not logged in
  useEffect(() => {
    if (!isAuthLoading && !user) {
      openAuthModal();
    }
  }, [isAuthLoading, user, openAuthModal]);

  // Request fullscreen for Zen Mode
  useEffect(() => {
    if (isZenMode) {
      document.documentElement.requestFullscreen?.();
    } else {
      if (document.fullscreenElement) {
        document.exitFullscreen?.();
      }
    }
  }, [isZenMode]);

  // Sync isZenMode when browser exits fullscreen
  useEffect(() => {
    const onFullscreenChange = () => {
      if (!document.fullscreenElement) {
        setZenMode(false);
      }
    };
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () =>
      document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, [setZenMode]);

  return (
    <div className="relative h-screen w-full overflow-hidden bg-black">
      <BackgroundScene />

      <div className="pointer-events-none relative z-10 flex h-full flex-col">
        {/* Top-right bar — Stats + Auth */}
        {!isZenMode && (
          <div
            className="pointer-events-auto absolute top-0 right-0 flex items-center gap-2 p-4 sm:p-6"
            style={focusStyle(focusTopVisible)}
          >
            <GlassButton className="" size="pill">
              <StreakFlame className="mb-1 size-5" />
              <span className="font-bold text-sm tabular-nums">
                {currentStreak}
              </span>
            </GlassButton>
            <GlassButton size="pillxl">
              <AnimatedClock
                className="size-5 text-white/60"
                active={timerState === "running"}
              />
              <span className="font-bold text-sm tabular-nums">
                {todayFocus >= 60
                  ? `${Math.floor(todayFocus / 60)}h ${todayFocus % 60}m`
                  : `${todayFocus}m`}
              </span>
            </GlassButton>
            <GlassButton
              onClick={toggleStatsModal}
              title="Statistics"
              aria-label="Statistics"
              variant={isStatsModalOpen ? "active" : "default"}
            >
              <BarChart3 className="size-5" />
            </GlassButton>
            <GlassButton
              onClick={toggleLeaderboard}
              title="Leaderboard"
              aria-label="Leaderboard"
              variant={isLeaderboardOpen ? "active" : "default"}
            >
              <Trophy className="size-5" />
            </GlassButton>
            <GlassButton
              onClick={toggleRoomBrowser}
              title="Study Rooms"
              aria-label="Study Rooms"
              variant={isRoomBrowserOpen ? "active" : "default"}
            >
              <Users className="size-5" />
            </GlassButton>
            {user ? (
              <UserMenu />
            ) : (
              <GlassButton
                onClick={toggleAuthModal}
                title="Sign In"
                aria-label="Sign In"
                variant={isAuthModalOpen ? "active" : "default"}
              >
                <LogIn className="size-5" />
              </GlassButton>
            )}
          </div>
        )}

        {/* Timer Display (Center) */}
        <div className="flex flex-1 items-center justify-center">
          <TimerDisplay />
        </div>

        {/* Control Bar (Bottom) */}
        {!isZenMode && <ControlBar style={focusStyle(focusBottomVisible)} />}

        {/* Zen Mode exit hint */}
        {isZenMode && (
          <button
            type="button"
            onClick={toggleZenMode}
            title="Exit Zen Mode"
            aria-label="Exit Zen Mode"
            className="pointer-events-auto absolute right-5 bottom-5 rounded-full bg-white/10 p-3 text-white opacity-0 backdrop-blur-sm transition-opacity duration-300 hover:opacity-100"
          >
            <Minimize className="size-5" />
          </button>
        )}
      </div>

      <TaskList />
      <SceneSelector />
      <EffectSelector />
      <SoundscapeMixer />
      <MusicPlayer />
      <TimerSettings />
      <StatsPanel />
      <RoomBrowser />
      <RoomView />
      <LeaderboardPanel />
      <ProfilePanel />
      <AuthModal />
      <BetaHubPopup />
      <DebugOverlay />
      <PersistentMediaPlayer />
      <DocumentTitleUpdater />
    </div>
  );
}
