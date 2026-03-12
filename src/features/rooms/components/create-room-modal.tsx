"use client";

import { useState } from "react";
import { Modal } from "@/components/studylofi/modal";
import { useRooms } from "../hooks/use-rooms";

interface CreateRoomModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated: (roomId: string) => void;
}

export function CreateRoomModal({
  isOpen,
  onClose,
  onCreated,
}: CreateRoomModalProps) {
  const { createRoom } = useRooms();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [handle, setHandle] = useState("");
  const [enableChat, setEnableChat] = useState(true);
  const [lockRoom, setLockRoom] = useState(false);
  const [discoverable, setDiscoverable] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!name.trim() || isSubmitting) return;
    setIsSubmitting(true);

    const roomId = await createRoom({
      name: name.trim(),
      description: description.trim() || undefined,
      handle: handle.trim() || undefined,
      roomType: "public",
      enableChat,
      lockRoom,
      discoverable,
      maxMembers: 10,
    });

    setIsSubmitting(false);
    if (roomId) {
      // Reset form
      setName("");
      setDescription("");
      setHandle("");
      onCreated(roomId);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Create Room"
      description="Create a study room for you and your friends."
      maxWidth="2xl"
      minHeight="200px"
    >
      <div className="space-y-4">
        {/* Name */}
        <div>
          <label
            htmlFor="room-name"
            className="mb-1.5 block font-semibold text-sm text-white"
          >
            Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            id="room-name"
            placeholder="My study room"
            maxLength={50}
            className="h-10 w-full rounded-xl border-0 bg-white/8 px-3 text-sm text-white placeholder:text-white/40 focus:outline-none"
          />
        </div>

        {/* About */}
        <div>
          <label
            htmlFor="room-about"
            className="mb-1.5 block font-semibold text-sm text-white"
          >
            About
          </label>
          <input
            id="room-about"
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe your study room"
            maxLength={100}
            className="h-10 w-full rounded-xl border-0 bg-white/8 px-3 text-sm text-white placeholder:text-white/40 focus:outline-none"
          />
        </div>

        {/* Room handle */}
        <div>
          <label
            htmlFor="room-handle"
            className="mb-1.5 block font-semibold text-sm text-white"
          >
            Room handle
          </label>
          <input
            id="room-handle"
            type="text"
            value={handle}
            onChange={(e) =>
              setHandle(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))
            }
            placeholder="my-room-123"
            maxLength={16}
            className="h-10 w-full rounded-xl border-0 bg-white/8 px-3 font-mono text-sm text-white placeholder:text-white/40 focus:outline-none"
          />
          <p className="mt-1 text-white/30 text-xs">
            4-16 characters, lowercase letters, numbers, and dashes.
          </p>
        </div>

        {/* Toggles */}
        <div className="divide-y divide-white/10 rounded-xl bg-white/5">
          <ToggleRow
            label="Enable chat during Pomodoro"
            checked={enableChat}
            onChange={setEnableChat}
          />
          <ToggleRow
            label="Lock room (no new members)"
            checked={lockRoom}
            onChange={setLockRoom}
          />
          <ToggleRow
            label="Discoverable"
            description="Make your room discoverable by others."
            checked={discoverable}
            onChange={setDiscoverable}
          />
        </div>

        {/* Submit */}
        <button
          type="button"
          onClick={handleSubmit}
          disabled={!name.trim() || isSubmitting}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-white/10 py-2.5 font-medium text-sm text-white transition-all duration-200 hover:bg-white/15 active:scale-[0.98] disabled:opacity-50"
        >
          {isSubmitting ? "Creating..." : "Create Room"}
        </button>
      </div>
    </Modal>
  );
}

function ToggleRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between px-4 py-3">
      <div>
        <div className="text-sm text-white">{label}</div>
        {description && (
          <div className="text-white/40 text-xs">{description}</div>
        )}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 rounded-full transition-colors ${
          checked ? "bg-white/30" : "bg-white/10"
        }`}
      >
        <div
          className={`absolute top-0.5 left-0.5 size-5 rounded-full bg-white transition-transform ${
            checked ? "translate-x-5" : "translate-x-0"
          }`}
        />
      </button>
    </div>
  );
}
