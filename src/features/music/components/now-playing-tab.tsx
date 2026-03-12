"use client";

import {
  Music as MusicIcon,
  Pause,
  Play,
  Repeat,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { GlassPanel, SliderInput } from "@/components/primitives";
import { cn } from "@/lib/utils";
import type { EmbedInfo, UploadedMedia } from "../types";
import { fetchMediaMetadata, formatTime, getEmbedInfo } from "./utils";

const PLATFORM_LABEL: Record<EmbedInfo["type"], string> = {
  youtube: "YouTube",
  spotify: "Spotify",
  apple: "Apple Music",
};

interface NowPlayingTabProps {
  uploadedMedia: UploadedMedia | null;
  youtubeUrl: string;
  isPlaying: boolean;
  isMuted: boolean;
  volume: number;
  currentTime: number;
  duration: number;
  isLooping: boolean;
  onClear: () => void;
  onPlayPause: () => void;
  onSeek: (v: number) => void;
  onVolumeChange: (v: number) => void;
  onToggleMute: () => void;
  onToggleLoop: () => void;
}

export function NowPlayingTab({
  uploadedMedia,
  youtubeUrl,
  isMuted,
  volume,
  isPlaying,
  currentTime,
  duration,
  isLooping,
  onClear,
  onPlayPause,
  onSeek,
  onVolumeChange,
  onToggleMute,
  onToggleLoop,
}: NowPlayingTabProps) {
  const embedInfo = getEmbedInfo(youtubeUrl);
  const [title, setTitle] = useState<string | null>(null);
  const [thumbnail, setThumbnail] = useState<string | null>(null);

  useEffect(() => {
    if (!(embedInfo && youtubeUrl)) {
      setTitle(null);
      setThumbnail(null);
      return;
    }
    fetchMediaMetadata(youtubeUrl, embedInfo.type)
      .then((data) => {
        setTitle(data?.title ?? null);
        setThumbnail(data?.thumbnail ?? null);
      })
      .catch(() => {
        setTitle(null);
        setThumbnail(null);
      });
  }, [youtubeUrl, embedInfo]);

  if (uploadedMedia) {
    return (
      <UploadedMediaCard
        uploadedMedia={uploadedMedia}
        isPlaying={isPlaying}
        isMuted={isMuted}
        volume={volume}
        currentTime={currentTime}
        duration={duration}
        isLooping={isLooping}
        onClear={onClear}
        onPlayPause={onPlayPause}
        onSeek={onSeek}
        onVolumeChange={onVolumeChange}
        onToggleMute={onToggleMute}
        onToggleLoop={onToggleLoop}
      />
    );
  }

  if (embedInfo) {
    return (
      <div className="flex items-center gap-3 rounded-xl bg-white/5 p-3">
        {thumbnail ? (
          // biome-ignore lint/performance/noImgElement: oEmbed thumbnail
          <img
            src={thumbnail}
            alt={title ?? ""}
            className="h-12 w-16 shrink-0 rounded-lg object-cover"
          />
        ) : (
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-white/10">
            <MusicIcon size={18} className="text-white/40" />
          </div>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold text-sm text-white">
            {title ?? PLATFORM_LABEL[embedInfo.type]}
          </p>
          <p className="mt-0.5 text-white/40 text-xs">
            {PLATFORM_LABEL[embedInfo.type]}
          </p>
        </div>
        <button
          type="button"
          onClick={onClear}
          title="Stop"
          className="shrink-0 rounded-lg p-1.5 text-white/40 transition-all duration-200 hover:bg-white/10 hover:text-white active:scale-95"
        >
          <X size={14} />
        </button>
      </div>
    );
  }

  return (
    <GlassPanel
      variant="muted"
      padding="lg"
      className="flex min-h-48 flex-col items-center justify-center gap-3 rounded-xl"
    >
      <MusicIcon size={36} className="text-white/20" />
      <div className="text-center">
        <p className="font-semibold text-sm text-white/50">Nothing playing</p>
        <p className="mt-1 text-white/30 text-xs">
          Paste a URL above or pick from Browse
        </p>
      </div>
    </GlassPanel>
  );
}

// ─── Uploaded file card ────────────────────────────────────────────────────

interface UploadedMediaCardProps {
  uploadedMedia: UploadedMedia;
  isPlaying: boolean;
  isMuted: boolean;
  volume: number;
  currentTime: number;
  duration: number;
  isLooping: boolean;
  onClear: () => void;
  onPlayPause: () => void;
  onSeek: (v: number) => void;
  onVolumeChange: (v: number) => void;
  onToggleMute: () => void;
  onToggleLoop: () => void;
}

function UploadedMediaCard({
  uploadedMedia,
  isPlaying,
  isMuted,
  volume,
  currentTime,
  duration,
  isLooping,
  onClear,
  onPlayPause,
  onSeek,
  onVolumeChange,
  onToggleMute,
  onToggleLoop,
}: UploadedMediaCardProps) {
  return (
    <div className="space-y-3">
      {/* Info row */}
      <div className="flex items-center gap-3 rounded-xl bg-white/5 p-3 ring-1 ring-white/10 ring-inset">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-white/10">
          <MusicIcon size={18} className="text-white/40" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold text-sm text-white">
            {uploadedMedia.name}
          </p>
          <p className="mt-0.5 text-white/40 text-xs capitalize">
            {uploadedMedia.type} file
          </p>
        </div>
        <button
          type="button"
          onClick={onClear}
          title="Remove"
          className="shrink-0 rounded-lg p-1.5 text-white/40 transition-all duration-200 hover:bg-white/10 hover:text-white active:scale-95"
        >
          <X size={14} />
        </button>
      </div>

      {/* Controls */}
      <div className="rounded-xl bg-white/5 px-4 py-3 ring-1 ring-white/10 ring-inset">
        {/* Seek bar */}
        <div className="mb-3 flex items-center gap-2">
          <span className="w-9 text-right text-white/40 text-xs tabular-nums">
            {formatTime(currentTime)}
          </span>
          <SliderInput
            value={currentTime}
            min={0}
            max={duration || 0}
            step={0.1}
            onChange={onSeek}
            ariaLabel="Seek"
            className="flex-1"
          />
          <span className="w-9 text-white/40 text-xs tabular-nums">
            {formatTime(duration)}
          </span>
        </div>

        {/* Playback controls */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onPlayPause}
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/10 transition-all duration-200 hover:bg-white/20 active:scale-95"
          >
            {isPlaying ? (
              <Pause size={15} />
            ) : (
              <Play size={15} className="ml-0.5" />
            )}
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            title={isMuted ? "Unmute" : "Mute"}
            className="shrink-0 text-white/50 transition-all duration-200 hover:text-white active:scale-95"
          >
            {isMuted || volume === 0 ? (
              <VolumeX size={15} />
            ) : (
              <Volume2 size={15} />
            )}
          </button>
          <SliderInput
            value={isMuted ? 0 : volume}
            min={0}
            max={1}
            step={0.01}
            onChange={onVolumeChange}
            ariaLabel="Volume"
            className="w-20"
          />
          <div className="flex-1" />
          <button
            type="button"
            onClick={onToggleLoop}
            title={isLooping ? "Loop: On" : "Loop: Off"}
            className={cn(
              "shrink-0 rounded-lg p-1.5 transition-all duration-200 active:scale-95",
              isLooping
                ? "bg-white/15 text-white"
                : "text-white/40 hover:text-white/70",
            )}
          >
            <Repeat size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
