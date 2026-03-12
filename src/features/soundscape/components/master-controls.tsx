"use client";

import { BookmarkPlus, Pause, Play, RotateCcw, Volume2 } from "lucide-react";
import { SliderInput } from "@/components/primitives";

interface MasterControlsProps {
  globalVolume: number;
  isPaused: boolean;
  onVolumeChange: (volume: number) => void;
  onPauseToggle: () => void;
  onReset: () => void;
  onSavePreset: () => void;
}

export function MasterControls({
  globalVolume,
  isPaused,
  onVolumeChange,
  onPauseToggle,
  onReset,
  onSavePreset,
}: MasterControlsProps) {
  return (
    <div className="flex items-center gap-3">
      {/* Global Volume */}
      <div className="flex flex-1 items-center gap-3">
        <Volume2 size={16} className="shrink-0 text-white/60" />
        <SliderInput
          value={globalVolume}
          min={0}
          max={1}
          step={0.01}
          onChange={onVolumeChange}
          ariaLabel="Global volume"
          className="flex-1"
        />
        <span className="w-10 text-right text-white/60 text-xs">
          {Math.round(globalVolume * 100)}%
        </span>
      </div>

      {/* Control Buttons */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onPauseToggle}
          className="flex items-center justify-center rounded-lg bg-white/10 p-2.5 transition-all duration-200 hover:bg-white/15 active:scale-95"
          title={isPaused ? "Resume all sounds" : "Pause all sounds"}
        >
          {isPaused ? (
            <Play size={16} className="text-white" />
          ) : (
            <Pause size={16} className="text-white" />
          )}
        </button>

        <button
          type="button"
          onClick={onReset}
          className="flex items-center justify-center rounded-lg bg-white/10 p-2.5 transition-all duration-200 hover:bg-white/15 active:scale-95"
          title="Reset - Turn off all sounds"
        >
          <RotateCcw size={16} className="text-white" />
        </button>

        <button
          type="button"
          onClick={onSavePreset}
          className="flex items-center justify-center rounded-lg bg-white/10 p-2.5 transition-all duration-200 hover:bg-white/15 active:scale-95"
          title="Save current mix as preset"
        >
          <BookmarkPlus size={16} className="text-white" />
        </button>
      </div>
    </div>
  );
}
