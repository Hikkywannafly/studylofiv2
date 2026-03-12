"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as profileApi from "@/lib/api/profile";
import { useAuthStore } from "../use-auth-store";
import { queryKeys } from "./keys";

export function useProfileQuery(userId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.profile.detail(userId ?? ""),
    queryFn: () => profileApi.fetchProfile(userId as string),
    enabled: !!userId,
    staleTime: 60_000,
  });
}

export function useUpdateProfileMutation() {
  const queryClient = useQueryClient();
  const userId = useAuthStore((s) => s.user?.id);

  return useMutation({
    mutationFn: async (updates: {
      nickname?: string;
      bio?: string | null;
      country?: string | null;
    }) => {
      if (!userId) throw new Error("Not authenticated");
      await profileApi.updateProfile(userId, updates);
      return updates;
    },
    onSuccess: () => {
      if (userId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.profile.detail(userId),
        });
      }
    },
  });
}

export function useUploadAvatarMutation() {
  const queryClient = useQueryClient();
  const userId = useAuthStore((s) => s.user?.id);

  return useMutation({
    mutationFn: async (file: File) => {
      if (!userId) throw new Error("Not authenticated");
      return profileApi.uploadAvatar(userId, file);
    },
    onSuccess: () => {
      if (userId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.profile.detail(userId),
        });
      }
    },
  });
}
