"use client";

import { X } from "lucide-react";
import type { SoundTrack } from "../types";

interface ActiveSoundsBarProps {
  activeSounds: SoundTrack[];
  onToggle: (soundId: string) => void;
}

export function ActiveSoundsBar({
  activeSounds,
  onToggle,
}: ActiveSoundsBarProps) {
  if (activeSounds.length === 0) return null;

  return (
    <div className="mb-3 flex flex-wrap gap-1">
      {activeSounds.map((sound) => (
        <button
          key={sound.id}
          type="button"
          className="group inline-flex cursor-pointer items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 text-xs transition-colors hover:bg-white/20"
          onClick={() => onToggle(sound.id)}
          title={`Turn off ${sound.name}`}
        >
          <span>{sound.emoji}</span>
          <span className="text-white/70 group-hover:text-white">
            {sound.name}
          </span>
          <X
            size={12}
            className="-mr-1 text-white/60 opacity-0 transition-opacity hover:text-white group-hover:opacity-100"
          />
        </button>
      ))}
    </div>
  );
}
