"use client";

import { ArrowRight, Loader2, Plus, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { GlassPanel } from "@/components/primitives";
import { Modal } from "@/components/studylofi/modal";
import { useAuthStore } from "@/hooks/use-auth-store";
import { useUIStore } from "@/hooks/use-ui-store";
import { useRooms } from "../hooks/use-rooms";
import type { StudyRoom } from "../types";
import { CreateRoomModal } from "./create-room-modal";

function AvatarStack({ count }: { count: number }) {
  const shown = Math.min(count, 3);
  const extra = count - shown;
  return (
    <div className="-space-x-2 flex">
      {Array.from({ length: shown }, (_, i) => (
        <div
          key={i}
          className="flex size-7 items-center justify-center rounded-full bg-white/15 text-[10px] text-white/70 ring-1 ring-black/30"
        >
          <Users className="size-3.5" />
        </div>
      ))}
      {extra > 0 && (
        <div className="flex size-7 items-center justify-center rounded-full bg-white/10 text-[10px] text-white/60 ring-1 ring-black/30">
          +{extra}
        </div>
      )}
    </div>
  );
}

function RoomRow({
  room,
  onJoin,
}: {
  room: StudyRoom;
  onJoin: (roomId: string) => void;
}) {
  return (
    <div className="flex items-center gap-4 px-4 py-3">
      {/* Name + description */}
      <div className="min-w-0 flex-1">
        <div className="font-semibold text-sm text-white">{room.roomName}</div>
        {room.description && (
          <div className="truncate text-white/40 text-xs">
            {room.description}
          </div>
        )}
      </div>

      {/* Members */}
      <div className="hidden shrink-0 sm:block">
        <AvatarStack count={room.memberCount} />
      </div>

      {/* Owner */}
      <div className="hidden w-28 shrink-0 truncate text-white/50 text-xs sm:block">
        {room.ownerName ?? "—"}
      </div>

      {/* Join */}
      <button
        type="button"
        onClick={() => onJoin(room.roomId)}
        className="flex shrink-0 items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-sm text-white transition-all duration-200 hover:bg-white/20 active:scale-95"
      >
        Join <ArrowRight className="size-3.5" />
      </button>
    </div>
  );
}

export function RoomBrowser() {
  const { isRoomBrowserOpen, toggleRoomBrowser } = useUIStore();
  const user = useAuthStore((s) => s.user);
  const { rooms, isLoadingRooms, fetchRooms, joinRoom } = useRooms();
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  useEffect(() => {
    if (isRoomBrowserOpen) {
      fetchRooms();
    }
  }, [isRoomBrowserOpen, fetchRooms]);

  const handleJoin = async (roomId: string) => {
    if (!user) return;
    await joinRoom(roomId);
    toggleRoomBrowser();
  };

  return (
    <>
      <Modal
        isOpen={isRoomBrowserOpen}
        onClose={toggleRoomBrowser}
        title="Focus Together Rooms"
        description="Jump into a public room and focus together."
        maxWidth="2xl"
      >
        <div className="space-y-3">
          {/* Create room button */}
          {user && (
            <button
              type="button"
              onClick={() => setIsCreateOpen(true)}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-white/10 py-2.5 font-medium text-sm text-white transition-all duration-200 hover:bg-white/15 active:scale-[0.98]"
            >
              <Plus className="size-4" />
              Create Room
            </button>
          )}

          {/* Room list */}
          {isLoadingRooms ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="size-5 animate-spin text-white/40" />
            </div>
          ) : rooms.length > 0 ? (
            <GlassPanel padding="none">
              {/* Header */}
              <div className="hidden items-center gap-4 border-white/10 border-b px-4 py-2 text-white/40 text-xs sm:flex">
                <div className="flex-1">Name</div>
                <div className="w-20 shrink-0 text-center">Members</div>
                <div className="w-28 shrink-0">Host</div>
                <div className="w-20 shrink-0" />
              </div>

              {/* Rows */}
              <div className="divide-y divide-white/10">
                {rooms.map((room) => (
                  <RoomRow key={room.roomId} room={room} onJoin={handleJoin} />
                ))}
              </div>
            </GlassPanel>
          ) : (
            <div className="py-12 text-center text-sm text-white/40">
              No active rooms yet. Be the first to create one!
            </div>
          )}
        </div>
      </Modal>

      <CreateRoomModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onCreated={async (roomId) => {
          setIsCreateOpen(false);
          await joinRoom(roomId);
          toggleRoomBrowser();
        }}
      />
    </>
  );
}
