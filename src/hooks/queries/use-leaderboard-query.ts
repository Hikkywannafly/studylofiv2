"use client";

import { useQuery } from "@tanstack/react-query";
import type { LeaderboardTab } from "@/features/leaderboard/types";
import { fetchLeaderboard } from "@/lib/api/leaderboard";
import { useAuthStore } from "../use-auth-store";
import { queryKeys } from "./keys";
import { withTimeout } from "./utils";

export function useLeaderboardQuery(tab: LeaderboardTab, enabled = true) {
  const userId = useAuthStore((s) => s.user?.id);

  return useQuery({
    queryKey: queryKeys.leaderboard.tab(tab),
    queryFn: () => withTimeout(fetchLeaderboard(tab, userId)),
    enabled,
    staleTime: 30_000,
    retry: 2,
  });
}
