import { CHAT_PAGE_SIZE } from "@/features/rooms/constants";
import type {
  ChatMessage,
  CreateRoomPayload,
  RoomMember,
  StudyRoom,
} from "@/features/rooms/types";
import { createClient } from "@/supabase-clients/client";

// ── Mappers ──────────────────────────────────────────────────

function mapRoom(r: Record<string, unknown>): StudyRoom {
  return {
    roomId: r.room_id as string,
    roomName: r.room_name as string,
    description: r.description as string | null,
    handle: r.handle as string | null,
    roomType: r.room_type as StudyRoom["roomType"],
    tags: r.tags as string[] | null,
    enableChat: r.enable_chat as boolean,
    lockRoom: r.lock_room as boolean,
    maxMembers: r.max_members as number,
    ownerId: r.owner_id as string | null,
    ownerName: r.owner_name as string | null,
    ownerAvatar: r.owner_avatar as string | null,
    memberCount: Number(r.member_count ?? 0),
    createdAt: r.created_at as string,
  };
}

function mapMember(m: Record<string, unknown>): RoomMember {
  return {
    userId: m.user_id as string,
    nickname: m.nickname as string,
    avatarUrl: m.avatar_url as string | null,
    status: m.status as RoomMember["status"],
    focusMinutesToday: (m.focus_minutes_today as number) ?? 0,
    currentSessionStart: m.current_session_start as string | null,
    lastSeenAt: m.last_seen_at as string,
  };
}

// ── Queries ──────────────────────────────────────────────────

export async function fetchRooms(): Promise<StudyRoom[]> {
  const supabase = createClient();
  const { data, error } = await supabase.rpc("get_active_rooms", {
    p_limit: 30,
  });
  if (error || !data) return [];
  return (data as Record<string, unknown>[]).map(mapRoom);
}

export async function fetchRoomMembers(roomId: string): Promise<RoomMember[]> {
  const supabase = createClient();
  const { data, error } = await supabase.rpc("get_room_members", {
    p_room_id: roomId,
  });
  if (error || !data) return [];
  return (data as Record<string, unknown>[]).map(mapMember);
}

export async function fetchRoomMessages(
  roomId: string,
): Promise<ChatMessage[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("chat_messages")
    .select("*, profiles:user_id(nickname, avatar_url)")
    .eq("room_id", roomId)
    .order("created_at", { ascending: true })
    .limit(CHAT_PAGE_SIZE);

  if (error || !data) return [];

  return data.map((m: Record<string, unknown>) => {
    const profile = m.profiles as Record<string, unknown> | null;
    return {
      id: m.id as string,
      roomId: m.room_id as string,
      userId: m.user_id as string,
      content: m.content as string,
      messageType: (m.message_type as ChatMessage["messageType"]) ?? "text",
      replyToId: m.reply_to_id as string | null,
      createdAt: m.created_at as string,
      nickname: profile?.nickname as string | undefined,
      avatarUrl: profile?.avatar_url as string | null | undefined,
    };
  });
}

// ── Mutations ────────────────────────────────────────────────

export async function joinRoom(roomId: string, userId: string): Promise<void> {
  const supabase = createClient();
  await supabase.from("room_users").upsert(
    {
      room_id: roomId,
      user_id: userId,
      status: "studying",
      last_seen_at: new Date().toISOString(),
    },
    { onConflict: "room_id,user_id" },
  );
}

export async function leaveRoom(roomId: string, userId: string): Promise<void> {
  const supabase = createClient();
  await supabase
    .from("room_users")
    .delete()
    .eq("room_id", roomId)
    .eq("user_id", userId);
}

export async function sendMessage(
  roomId: string,
  userId: string,
  content: string,
  replyToId?: string,
): Promise<void> {
  const supabase = createClient();
  await supabase.from("chat_messages").insert({
    room_id: roomId,
    user_id: userId,
    content: content.trim(),
    message_type: "text",
    reply_to_id: replyToId ?? null,
  });
}

export async function createRoom(
  userId: string,
  payload: CreateRoomPayload,
): Promise<string | null> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("study_rooms")
    .insert({
      owner_id: userId,
      name: payload.name,
      description: payload.description ?? null,
      handle: payload.handle ?? null,
      room_type: payload.roomType,
      is_public: payload.roomType === "public",
      enable_chat: payload.enableChat,
      lock_room: payload.lockRoom,
      discoverable: payload.discoverable,
      max_members: payload.maxMembers,
      tags: payload.tags ?? null,
    })
    .select("id")
    .single();

  if (error) {
    console.error("Failed to create room:", error);
    return null;
  }
  return data?.id as string | null;
}

export async function updatePresence(
  roomId: string,
  userId: string,
  status: "studying" | "break" | "idle",
): Promise<void> {
  const supabase = createClient();
  await supabase
    .from("room_users")
    .update({
      status,
      last_seen_at: new Date().toISOString(),
    })
    .eq("room_id", roomId)
    .eq("user_id", userId);
}
