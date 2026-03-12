"use client";

import { useCallback } from "react";
import {
  useCreateRoomMutation,
  useJoinRoomMutation,
  useLeaveRoomMutation,
  useRoomMembersQuery,
  useRoomMessagesQuery,
  useRoomRealtimeMessages,
  useRoomsListQuery,
  useSendMessageMutation,
  useUpdatePresenceMutation,
} from "@/hooks/queries/use-rooms-query";
import type { CreateRoomPayload } from "../types";
import { useRoomStore } from "./use-room-store";

/**
 * Convenience hook combining React Query data + mutations + Zustand room state.
 * Drop-in replacement for the old `useRooms()` hook.
 */
export function useRooms() {
  const { currentRoomId, setCurrentRoomId } = useRoomStore();

  // ── Queries ────────────────────────────────────────────────
  const roomsQuery = useRoomsListQuery();
  const membersQuery = useRoomMembersQuery(currentRoomId);
  const messagesQuery = useRoomMessagesQuery(currentRoomId);

  // Realtime subscription for new chat messages
  useRoomRealtimeMessages(currentRoomId);

  // ── Mutations ──────────────────────────────────────────────
  const joinMutation = useJoinRoomMutation();
  const leaveMutation = useLeaveRoomMutation();
  const sendMutation = useSendMessageMutation();
  const createMutation = useCreateRoomMutation();
  const presenceMutation = useUpdatePresenceMutation();

  // ── Actions ────────────────────────────────────────────────
  const fetchRooms = useCallback(() => {
    roomsQuery.refetch();
  }, [roomsQuery]);

  const joinRoom = useCallback(
    async (roomId: string) => {
      await joinMutation.mutateAsync(roomId);
      setCurrentRoomId(roomId);
    },
    [joinMutation, setCurrentRoomId],
  );

  const leaveRoom = useCallback(async () => {
    if (!currentRoomId) return;
    await leaveMutation.mutateAsync(currentRoomId);
    setCurrentRoomId(null);
  }, [currentRoomId, leaveMutation, setCurrentRoomId]);

  const sendMessage = useCallback(
    async (content: string, replyToId?: string) => {
      if (!currentRoomId) return;
      await sendMutation.mutateAsync({
        roomId: currentRoomId,
        content,
        replyToId,
      });
    },
    [currentRoomId, sendMutation],
  );

  const createRoom = useCallback(
    async (payload: CreateRoomPayload) => {
      return createMutation.mutateAsync(payload);
    },
    [createMutation],
  );

  const updatePresence = useCallback(
    async (status: "studying" | "break" | "idle") => {
      if (!currentRoomId) return;
      await presenceMutation.mutateAsync({
        roomId: currentRoomId,
        status,
      });
    },
    [currentRoomId, presenceMutation],
  );

  return {
    // State
    rooms: roomsQuery.data ?? [],
    currentRoomId,
    members: membersQuery.data ?? [],
    messages: messagesQuery.data ?? [],
    isLoadingRooms: roomsQuery.isLoading,
    isLoadingMembers: membersQuery.isLoading,
    isLoadingMessages: messagesQuery.isLoading,

    // Actions
    fetchRooms,
    joinRoom,
    leaveRoom,
    sendMessage,
    createRoom,
    updatePresence,
  };
}
