"use client";

import { History, X } from "lucide-react";
import { useEffect, useState } from "react";
import { GlassPanel } from "@/components/primitives";
import { fetchMediaMetadata, getEmbedInfo } from "./utils";

interface HistoryTabProps {
  history: string[];
  onSelect: (url: string) => void;
  onRemove: (url: string) => void;
}

function getPlatform(url: string): { label: string; color: string } {
  if (url.includes("spotify.com"))
    return { label: "Spotify", color: "text-green-400" };
  if (url.includes("music.apple.com"))
    return { label: "Apple Music", color: "text-pink-400" };
  return { label: "YouTube", color: "text-red-400" };
}

export function HistoryTab({ history, onSelect, onRemove }: HistoryTabProps) {
  const [titles, setTitles] = useState<Record<string, string>>({});

  // biome-ignore lint/correctness/useExhaustiveDependencies: only refetch when history changes
  useEffect(() => {
    history.forEach((url) => {
      if (titles[url]) return;
      const embedInfo = getEmbedInfo(url);
      if (!embedInfo) return;
      fetchMediaMetadata(url, embedInfo.type)
        .then((data) => {
          if (data?.title) {
            setTitles((prev) => ({ ...prev, [url]: data.title }));
          }
        })
        .catch(() => {});
    });
  }, [history]);

  if (history.length === 0) {
    return (
      <GlassPanel
        variant="muted"
        padding="lg"
        className="flex min-h-48 flex-col items-center justify-center gap-2 rounded-xl"
      >
        <History size={28} className="text-white/20" />
        <p className="text-sm text-white/40">No history yet</p>
      </GlassPanel>
    );
  }

  return (
    <div className="divide-y divide-white/8 rounded-xl bg-white/5">
      {history.map((url) => {
        const platform = getPlatform(url);
        const displayTitle = titles[url];
        return (
          <div
            key={url}
            className="group flex items-center gap-3 px-4 py-3 transition-colors first:rounded-t-xl last:rounded-b-xl hover:bg-white/5"
          >
            <button
              type="button"
              onClick={() => onSelect(url)}
              className="flex min-w-0 flex-1 items-center gap-3"
            >
              <span
                className={`shrink-0 font-medium text-xs ${platform.color}`}
              >
                {platform.label}
              </span>
              <span className="min-w-0 flex-1 truncate text-left text-sm text-white/70 transition-colors group-hover:text-white">
                {displayTitle ?? (
                  <span className="text-white/30 italic">Loading...</span>
                )}
              </span>
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onRemove(url);
              }}
              title="Remove"
              className="shrink-0 rounded p-1 text-white/30 opacity-0 transition-all duration-200 hover:text-white active:scale-95 group-hover:opacity-100"
            >
              <X size={13} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
