"use client";

import { Loader2 } from "lucide-react";
import { SliderInput } from "@/components/primitives";
import { cn } from "@/lib/utils";
import type { SoundTrack } from "../types";

interface SoundCardProps {
  sound: SoundTrack;
  soundState: {
    id: string;
    isPlaying: boolean;
    volume: number;
    isMuted: boolean;
  };
  isLoading: boolean;
  onToggle: (soundId: string) => void;
  onVolumeChange: (soundId: string, volume: number) => void;
}

export function SoundCard({
  sound,
  soundState,
  isLoading,
  onToggle,
  onVolumeChange,
}: SoundCardProps) {
  return (
    <button
      key={sound.id}
      type="button"
      onClick={() => !isLoading && onToggle(sound.id)}
      disabled={isLoading}
      className={cn(
        "flex cursor-pointer flex-col items-center rounded-2xl p-2 transition-all duration-200",
        soundState.isPlaying ? "bg-white/20" : "bg-white/5 hover:bg-white/10",
        isLoading && "cursor-wait opacity-70",
      )}
    >
      <div className="relative mb-2 text-3xl drop-shadow-md filter">
        {sound.emoji}
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/30">
            <Loader2 size={20} className="animate-spin text-white" />
          </div>
        )}
      </div>
      <div className="mb-2 font-medium text-sm">{sound.name}</div>

      {soundState.isPlaying && (
        <SliderInput
          value={soundState.volume}
          min={0}
          max={1}
          step={0.01}
          onChange={(v) => onVolumeChange(sound.id, v)}
          onClick={(e) => e.stopPropagation()}
          ariaLabel={`${sound.name} volume`}
        />
      )}
    </button>
  );
}
