"use client";

import { ChevronDown, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { SoundTrack } from "../types";

interface CategorySectionProps {
  category: string;
  sounds: SoundTrack[];
  isExpanded: boolean;
  onToggle: () => void;
  renderSoundCard: (sound: SoundTrack) => React.ReactNode;
}

export function CategorySection({
  category,
  sounds,
  isExpanded,
  onToggle,
  renderSoundCard,
}: CategorySectionProps) {
  return (
    <div>
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center justify-between rounded-lg px-1 py-2 text-left transition-colors hover:bg-white/5"
      >
        <div className="flex items-center gap-2">
          {isExpanded ? (
            <ChevronDown size={16} className="text-white/50" />
          ) : (
            <ChevronRight size={16} className="text-white/50" />
          )}
          <span className="font-semibold text-sm">{category}</span>
          <span className="text-white/40 text-xs">({sounds.length})</span>
        </div>
      </button>

      <div
        className={cn(
          "grid grid-cols-4 gap-3 overflow-hidden p-1 transition-all duration-300",
          isExpanded ? "max-h-[2000px] opacity-100" : "max-h-0 opacity-0",
        )}
      >
        {isExpanded && sounds.map((sound) => renderSoundCard(sound))}
      </div>
    </div>
  );
}
