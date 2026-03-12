"use client";

import { Play } from "lucide-react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { DEFAULT_MUSIC } from "../constants";

interface BrowseTabProps {
  onSelectRecommended: (videoId: string) => void;
  currentVideoId?: string;
}

export function BrowseTab({
  onSelectRecommended,
  currentVideoId,
}: BrowseTabProps) {
  return (
    <div className="space-y-3">
      <h4 className="font-bold text-white/50 text-xs uppercase tracking-wider">
        No Copyright Music
      </h4>
      <div className="grid grid-cols-3 gap-2">
        {DEFAULT_MUSIC.map((music) => {
          const isActive = currentVideoId === music.videoId;
          return (
            <button
              key={music.id}
              type="button"
              onClick={() => onSelectRecommended(music.videoId)}
              className={cn(
                "group relative aspect-video overflow-hidden rounded-xl transition-all duration-200 active:scale-95",
                isActive
                  ? "ring-2 ring-white/60 ring-inset"
                  : "ring-1 ring-white/10 ring-inset hover:ring-white/30",
              )}
            >
              <Image
                src={music.thumbnailUrl}
                alt={music.title}
                fill
                sizes="(max-width: 768px) 33vw, 20vw"
                className="object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <div className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                <div className="flex size-8 items-center justify-center rounded-full bg-white/25 backdrop-blur-sm">
                  <Play size={13} fill="white" className="ml-0.5" />
                </div>
              </div>
              <div className="absolute right-0 bottom-0 left-0 p-2">
                <p className="line-clamp-2 font-medium text-white text-xs">
                  {music.title}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
