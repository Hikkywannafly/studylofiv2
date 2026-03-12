export interface StudyRoom {
  roomId: string;
  roomName: string;
  description: string | null;
  handle: string | null;
  roomType: "public" | "private" | "friends_only";
  tags: string[] | null;
  enableChat: boolean;
  lockRoom: boolean;
  maxMembers: number;
  ownerId: string | null;
  ownerName: string | null;
  ownerAvatar: string | null;
  memberCount: number;
  createdAt: string;
}

export interface RoomMember {
  userId: string;
  nickname: string;
  avatarUrl: string | null;
  status: "studying" | "break" | "idle";
  focusMinutesToday: number;
  currentSessionStart: string | null;
  lastSeenAt: string;
}

export interface ChatMessage {
  id: string;
  roomId: string;
  userId: string;
  content: string;
  messageType: "text" | "system" | "achievement";
  replyToId: string | null;
  createdAt: string;
  // Joined from profiles
  nickname?: string;
  avatarUrl?: string | null;
}

export interface CreateRoomPayload {
  name: string;
  description?: string;
  handle?: string;
  roomType: "public" | "private" | "friends_only";
  enableChat: boolean;
  lockRoom: boolean;
  discoverable: boolean;
  maxMembers: number;
  tags?: string[];
}
