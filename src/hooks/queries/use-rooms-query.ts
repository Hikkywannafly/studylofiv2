"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { ROOM_POLL_INTERVAL } from "@/features/rooms/constants";
import type { ChatMessage, CreateRoomPayload } from "@/features/rooms/types";
import * as roomsApi from "@/lib/api/rooms";
import { createClient } from "@/supabase-clients/client";
import { useAuthStore } from "../use-auth-store";
import { queryKeys } from "./keys";
import { withTimeout } from "./utils";

// ── Room list query ─────────────────────────────────────────

export function useRoomsListQuery(enabled = true) {
  return useQuery({
    queryKey: queryKeys.rooms.list(),
    queryFn: () => withTimeout(roomsApi.fetchRooms()),
    enabled,
    staleTime: 15_000,
  });
}

// ── Room members query (with polling) ───────────────────────

export function useRoomMembersQuery(roomId: string | null) {
  return useQuery({
    queryKey: queryKeys.rooms.members(roomId ?? ""),
    queryFn: () => withTimeout(roomsApi.fetchRoomMembers(roomId as string)),
    enabled: !!roomId,
    refetchInterval: ROOM_POLL_INTERVAL,
    staleTime: 10_000,
  });
}

// ── Room messages query ─────────────────────────────────────

export function useRoomMessagesQuery(roomId: string | null) {
  return useQuery({
    queryKey: queryKeys.rooms.messages(roomId ?? ""),
    queryFn: () => withTimeout(roomsApi.fetchRoomMessages(roomId as string)),
    enabled: !!roomId,
    staleTime: 0,
  });
}

// ── Mutations ───────────────────────────────────────────────

export function useJoinRoomMutation() {
  const queryClient = useQueryClient();
  const userId = useAuthStore((s) => s.user?.id);

  return useMutation({
    mutationFn: async (roomId: string) => {
      if (!userId) throw new Error("Not authenticated");
      await roomsApi.joinRoom(roomId, userId);
      return roomId;
    },
    onSuccess: (roomId) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.rooms.members(roomId),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.rooms.messages(roomId),
      });
    },
  });
}

export function useLeaveRoomMutation() {
  const queryClient = useQueryClient();
  const userId = useAuthStore((s) => s.user?.id);

  return useMutation({
    mutationFn: async (roomId: string) => {
      if (!userId) throw new Error("Not authenticated");
      await roomsApi.leaveRoom(roomId, userId);
      return roomId;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.rooms.list(),
      });
    },
  });
}

export function useSendMessageMutation() {
  const userId = useAuthStore((s) => s.user?.id);

  return useMutation({
    mutationFn: async ({
      roomId,
      content,
      replyToId,
    }: {
      roomId: string;
      content: string;
      replyToId?: string;
    }) => {
      if (!userId) throw new Error("Not authenticated");
      await roomsApi.sendMessage(roomId, userId, content, replyToId);
    },
  });
}

export function useCreateRoomMutation() {
  const queryClient = useQueryClient();
  const userId = useAuthStore((s) => s.user?.id);

  return useMutation({
    mutationFn: async (payload: CreateRoomPayload) => {
      if (!userId) throw new Error("Not authenticated");
      return roomsApi.createRoom(userId, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.rooms.list(),
      });
    },
  });
}

export function useUpdatePresenceMutation() {
  const userId = useAuthStore((s) => s.user?.id);

  return useMutation({
    mutationFn: async ({
      roomId,
      status,
    }: {
      roomId: string;
      status: "studying" | "break" | "idle";
    }) => {
      if (!userId) throw new Error("Not authenticated");
      await roomsApi.updatePresence(roomId, userId, status);
    },
  });
}

// ── Realtime subscription hook ──────────────────────────────

export function useRoomRealtimeMessages(roomId: string | null) {
  const queryClient = useQueryClient();
  const channelRef = useRef<ReturnType<
    ReturnType<typeof createClient>["channel"]
  > | null>(null);

  useEffect(() => {
    if (!roomId) return;

    const supabase = createClient();
    channelRef.current?.unsubscribe();
    channelRef.current = supabase
      .channel(`room-chat-${roomId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "chat_messages",
          filter: `room_id=eq.${roomId}`,
        },
        async (payload) => {
          const m = payload.new as Record<string, unknown>;
          const { data: profile } = await supabase
            .from("profiles")
            .select("nickname, avatar_url")
            .eq("id", m.user_id as string)
            .single();

          const newMsg: ChatMessage = {
            id: m.id as string,
            roomId: m.room_id as string,
            userId: m.user_id as string,
            content: m.content as string,
            messageType:
              (m.message_type as ChatMessage["messageType"]) ?? "text",
            replyToId: m.reply_to_id as string | null,
            createdAt: m.created_at as string,
            nickname: profile?.nickname ?? undefined,
            avatarUrl: profile?.avatar_url ?? null,
          };

          // Optimistically append to cache
          queryClient.setQueryData<ChatMessage[]>(
            queryKeys.rooms.messages(roomId),
            (old) => (old ? [...old, newMsg] : [newMsg]),
          );
        },
      )
      .subscribe();

    return () => {
      channelRef.current?.unsubscribe();
      channelRef.current = null;
    };
  }, [roomId, queryClient]);
}
