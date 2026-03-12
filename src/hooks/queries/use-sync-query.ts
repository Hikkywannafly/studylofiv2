"use client";

import { useQuery } from "@tanstack/react-query";
import { useCallback, useEffect, useRef } from "react";
import { useMusicStore } from "@/features/music/hooks/use-music-store";
import { useSceneStore } from "@/features/scenes/hooks/use-scene-store";
import { useAudioStore } from "@/features/soundscape/hooks/use-audio-store";
import { useStatsStore } from "@/features/stats/hooks/use-stats-store";
import { useTaskStore } from "@/features/tasks/hooks/use-task-store";
import { useTimerStore } from "@/features/timer/hooks/use-timer-store";
import type { PomodoroSettings } from "@/features/timer/types";
import { fetchMusicHistory } from "@/lib/api/music-history";
import * as settingsApi from "@/lib/api/settings";
import { fetchPresets } from "@/lib/api/soundscape-presets";
import * as statsApi from "@/lib/api/stats";
import { fetchTasks } from "@/lib/api/tasks";
import { useAuthStore } from "../use-auth-store";
import { queryKeys } from "./keys";
import { withTimeout } from "./utils";

/**
 * Replaces the old `useSync()` hook.
 * On login: pulls remote data → hydrates local stores.
 * On settings change: pushes to DB (debounced 2s).
 *
 * NOTE: Each query uses `useEffect` to apply data to stores — NOT `select`.
 * `select` runs during render and is for data transformation only, not
 * side effects. `useEffect` runs after render and is safe for setState calls.
 */
export function useSync() {
  const { user } = useAuthStore();
  const userId = user?.id;

  const currentSceneId = useSceneStore((s) => s.currentSceneId);
  const currentEffectId = useSceneStore((s) => s.currentEffectId);
  const isDayMode = useSceneStore((s) => s.isDayMode);
  const timerSettings = useTimerStore((s) => s.settings);

  // ── Pull on login ──────────────────────────────────────────

  const { data: remoteTasks } = useQuery({
    queryKey: queryKeys.tasks.list(userId ?? ""),
    queryFn: () => withTimeout(fetchTasks(userId as string)),
    enabled: !!userId,
    staleTime: Number.POSITIVE_INFINITY,
  });

  useEffect(() => {
    if (remoteTasks && remoteTasks.length > 0) {
      useTaskStore.setState({ tasks: remoteTasks });
    }
  }, [remoteTasks]);

  // Settings
  const { data: remoteSettings } = useQuery({
    queryKey: queryKeys.settings.user(userId ?? ""),
    queryFn: () => withTimeout(settingsApi.fetchSettings(userId as string)),
    enabled: !!userId,
    staleTime: Number.POSITIVE_INFINITY,
  });

  useEffect(() => {
    if (!remoteSettings) return;
    useSceneStore.setState({
      currentSceneId: remoteSettings.sceneId,
      currentEffectId: remoteSettings.effectId as ReturnType<
        typeof useSceneStore.getState
      >["currentEffectId"],
      isDayMode: remoteSettings.isDayMode,
    });
    useTimerStore
      .getState()
      .updateSettings(
        remoteSettings.pomodoroSettings as Partial<PomodoroSettings>,
      );
  }, [remoteSettings]);

  // Stats
  const { data: remoteStats } = useQuery({
    queryKey: queryKeys.stats.user(userId ?? ""),
    queryFn: () => withTimeout(statsApi.fetchStats(userId as string)),
    enabled: !!userId,
    staleTime: Number.POSITIVE_INFINITY,
  });

  useEffect(() => {
    if (!(remoteStats && userId)) return;

    const local = useStatsStore.getState();
    const dbHasData = remoteStats.xp > 0 || remoteStats.totalSessions > 0;
    const localHasData = local.xp > 0 || local.totalSessions > 0;

    if (dbHasData) {
      useStatsStore.setState({
        xp: remoteStats.xp,
        level: remoteStats.level,
        currentStreak: remoteStats.currentStreak,
        bestStreak: remoteStats.bestStreak,
        totalFocusTime: remoteStats.totalFocusTime,
        totalSessions: remoteStats.totalSessions,
        lastSessionDate: remoteStats.lastSessionDate,
        dailyStats: remoteStats.dailyStats,
      });
    } else if (localHasData) {
      statsApi.pushLocalStats(userId, local);
    }
  }, [remoteStats, userId]);

  // Presets
  const { data: remotePresets } = useQuery({
    queryKey: queryKeys.presets.list(userId ?? ""),
    queryFn: () => withTimeout(fetchPresets(userId as string)),
    enabled: !!userId,
    staleTime: Number.POSITIVE_INFINITY,
  });

  useEffect(() => {
    if (remotePresets && remotePresets.length > 0) {
      useAudioStore.setState({ soundPresets: remotePresets });
    }
  }, [remotePresets]);

  // Music history
  const { data: remoteHistory } = useQuery({
    queryKey: queryKeys.musicHistory.list(userId ?? ""),
    queryFn: () => withTimeout(fetchMusicHistory(userId as string)),
    enabled: !!userId,
    staleTime: Number.POSITIVE_INFINITY,
  });

  useEffect(() => {
    if (remoteHistory && remoteHistory.length > 0) {
      useMusicStore.setState({ youtubeHistory: remoteHistory });
    }
  }, [remoteHistory]);

  // ── Push settings on change (debounced 2s) ────────────────
  const pushSettings = useCallback(
    (uid: string, settings: settingsApi.AppSettings) => {
      settingsApi.upsertSettings(uid, settings);
    },
    [],
  );

  const pushTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (!userId) return;

    if (pushTimer.current) clearTimeout(pushTimer.current);
    pushTimer.current = setTimeout(() => {
      pushSettings(userId, {
        sceneId: currentSceneId,
        effectId: currentEffectId ?? "none",
        isDayMode,
        pomodoroSettings: {
          focusDuration: timerSettings.focusDuration,
          shortBreakDuration: timerSettings.shortBreakDuration,
          longBreakDuration: timerSettings.longBreakDuration,
          longBreakInterval: timerSettings.longBreakInterval,
          autoStartBreaks: timerSettings.autoStartBreaks,
          autoStartPomodoros: timerSettings.autoStartPomodoros,
          notificationSound: timerSettings.notificationSound,
          volume: timerSettings.volume,
        },
      });
    }, 2000);

    return () => {
      if (pushTimer.current) clearTimeout(pushTimer.current);
    };
  }, [
    userId,
    currentSceneId,
    currentEffectId,
    isDayMode,
    timerSettings,
    pushSettings,
  ]);
}
