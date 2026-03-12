"use client";

import { LogOut, MessageSquare, Users } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { useState } from "react";
import { GlassButton } from "@/components/primitives";
import { useRooms } from "../hooks/use-rooms";
import type { RoomMember } from "../types";
import { RoomChat } from "./room-chat";

// ── Member Card ──────────────────────────────────────────────

const STATUS_COLORS: Record<RoomMember["status"], string> = {
  studying: "bg-green-400",
  break: "bg-yellow-400",
  idle: "bg-white/30",
};

const STATUS_LABELS: Record<RoomMember["status"], string> = {
  studying: "Studying",
  break: "On Break",
  idle: "Idle",
};

function MemberCard({ member }: { member: RoomMember }) {
  return (
    <div className="flex items-center gap-3 rounded-xl bg-white/5 px-3 py-2.5">
      {/* Avatar */}
      <div className="relative">
        {member.avatarUrl ? (
          <Image
            src={member.avatarUrl}
            alt={member.nickname}
            width={36}
            height={36}
            className="size-9 rounded-full object-cover"
          />
        ) : (
          <div className="flex size-9 items-center justify-center rounded-full bg-white/15 font-semibold text-sm text-white">
            {member.nickname.charAt(0).toUpperCase()}
          </div>
        )}
        {/* Status dot */}
        <div
          className={`-right-0.5 -bottom-0.5 absolute size-3 rounded-full ring-2 ring-black/60 ${STATUS_COLORS[member.status]}`}
        />
      </div>

      {/* Info */}
      <div className="min-w-0 flex-1">
        <div className="truncate font-medium text-sm text-white">
          {member.nickname}
        </div>
        <div className="text-white/40 text-xs">
          {STATUS_LABELS[member.status]}
          {member.focusMinutesToday > 0 &&
            ` · ${member.focusMinutesToday}m today`}
        </div>
      </div>
    </div>
  );
}

// ── Room View Panel ──────────────────────────────────────────

export function RoomView() {
  const { currentRoomId, members, leaveRoom } = useRooms();
  const [showChat, setShowChat] = useState(true);

  if (!currentRoomId) return null;

  const currentRoom = members.length > 0 ? currentRoomId : null;
  if (!currentRoom) return null;

  return (
    <AnimatePresence>
      <motion.div
        key="room-view"
        initial={{ x: 320, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: 320, opacity: 0 }}
        transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
        className="pointer-events-auto fixed top-0 right-0 z-30 flex h-full w-[320px] flex-col bg-black/40 backdrop-blur-xl sm:w-[380px]"
      >
        {/* Header */}
        <div className="flex items-center gap-2 border-white/10 border-b px-4 py-3">
          <Users className="size-4 text-white/60" />
          <span className="flex-1 font-semibold text-sm text-white">
            Study Room
          </span>
          <span className="rounded-full bg-white/10 px-2 py-0.5 text-white/60 text-xs">
            {members.length} online
          </span>
          <GlassButton
            onClick={() => setShowChat(!showChat)}
            title="Toggle chat"
            variant={showChat ? "active" : "default"}
            className="!p-1.5"
          >
            <MessageSquare className="size-3.5" />
          </GlassButton>
          <button
            type="button"
            onClick={leaveRoom}
            className="rounded-lg p-1.5 text-white/50 transition-colors hover:bg-white/10 hover:text-white"
            title="Leave room"
          >
            <LogOut className="size-3.5" />
          </button>
        </div>

        {/* Members */}
        <div className="scrollbar-thin scrollbar-track-transparent scrollbar-thumb-white/20 flex-1 space-y-1.5 overflow-y-auto p-3">
          {members.map((m) => (
            <MemberCard key={m.userId} member={m} />
          ))}
          {members.length === 0 && (
            <p className="py-8 text-center text-sm text-white/30">
              No members yet
            </p>
          )}
        </div>

        {/* Chat (collapsible) */}
        {showChat && (
          <div className="h-[45%] border-white/10 border-t">
            <RoomChat />
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
