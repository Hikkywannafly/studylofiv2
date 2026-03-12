"use client";

import { Check, ChevronDown, Music, Music2, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useDraggable } from "@/features/timer/hooks/use-draggable";
import { useMusicStore } from "../hooks/use-music-store";
import { getEmbedInfo } from "./utils";

const IFRAME_HEIGHT: Record<string, number> = {
  youtube: 225,
  spotify: 152,
  apple: 169,
};

const PLATFORM_LABEL: Record<string, string> = {
  youtube: "YouTube",
  spotify: "Spotify",
  apple: "Apple Music",
};

export function PersistentMediaPlayer() {
  const {
    uploadedMedia,
    youtubeUrl,
    isPlaying,
    volume,
    isMuted,
    isLooping,
    isMiniPlayerHidden,
    setIsPlaying,
    setCurrentTime,
    setDuration,
    setYoutubeUrl,
    setIsMiniPlayerHidden,
  } = useMusicStore();

  const mediaRef = useRef<HTMLAudioElement | HTMLVideoElement | null>(null);
  const [mounted, setMounted] = useState(false);
  const [showChange, setShowChange] = useState(false);
  const [inputUrl, setInputUrl] = useState("");

  const { ref, position, dragHandleProps } = useDraggable({
    storageKey: "studylofi_miniplayer_position",
  });

  useEffect(() => setMounted(true), []);

  const embedInfo = useMemo(() => getEmbedInfo(youtubeUrl), [youtubeUrl]);

  // Sync volume for uploaded media
  useEffect(() => {
    if (mediaRef.current) {
      mediaRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  // Sync play/pause for uploaded media
  useEffect(() => {
    if (!mediaRef.current) return;
    if (isPlaying) {
      mediaRef.current.play().catch(console.error);
    } else {
      mediaRef.current.pause();
    }
  }, [isPlaying]);

  if (!mounted) return null;

  const handleUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputUrl.trim()) return;
    setYoutubeUrl(inputUrl.trim());
    setInputUrl("");
    setShowChange(false);
    setIsMiniPlayerHidden(false);
  };

  const handleStop = () => {
    setYoutubeUrl("");
    setIsPlaying(false);
    setIsMiniPlayerHidden(false);
    setShowChange(false);
  };

  const hasEmbed = !!embedInfo && !uploadedMedia;

  // Card position: use saved drag position, else default bottom-left
  const hasPos = position.x !== 0 || position.y !== 0;
  const cardPosStyle: React.CSSProperties = hasPos
    ? { left: position.x, top: position.y, transform: "translate(-50%, -50%)" }
    : { bottom: "80px", left: "16px" };

  return (
    <>
      {/* ── Uploaded media element (hidden, always mounted) ──────────── */}
      {uploadedMedia && (
        <div className="pointer-events-none fixed bottom-0 left-0 z-[9999]">
          {uploadedMedia.type === "video" ? (
            <video
              ref={mediaRef as React.RefObject<HTMLVideoElement>}
              src={uploadedMedia.url}
              className="hidden"
              onTimeUpdate={() =>
                mediaRef.current && setCurrentTime(mediaRef.current.currentTime)
              }
              onLoadedMetadata={() =>
                mediaRef.current && setDuration(mediaRef.current.duration)
              }
              onEnded={() => !isLooping && setIsPlaying(false)}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              playsInline
              loop={isLooping}
              autoPlay
            >
              <track kind="captions" />
            </video>
          ) : (
            <audio
              ref={mediaRef as React.RefObject<HTMLAudioElement>}
              src={uploadedMedia.url}
              className="hidden"
              onTimeUpdate={() =>
                mediaRef.current && setCurrentTime(mediaRef.current.currentTime)
              }
              onLoadedMetadata={() =>
                mediaRef.current && setDuration(mediaRef.current.duration)
              }
              onEnded={() => !isLooping && setIsPlaying(false)}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              loop={isLooping}
              autoPlay
            >
              <track kind="captions" />
            </audio>
          )}
        </div>
      )}

      {/* ── Embedded platform card ────────────────────────────────────── */}
      {hasEmbed && (
        <>
          {/* Pill — always at bottom-left, independent of card drag position */}
          {isMiniPlayerHidden && (
            <div
              className="fixed z-20"
              style={{ bottom: "80px", left: "16px" }}
            >
              <button
                type="button"
                onClick={() => setIsMiniPlayerHidden(false)}
                className="flex items-center gap-2 rounded-lg bg-black/40 px-3 py-2 text-white/70 text-xs backdrop-blur-md transition-all duration-200 hover:bg-black/60 hover:text-white active:scale-95"
              >
                <Music size={12} />
                <span>Music playing</span>
                <ChevronDown size={12} className="rotate-180" />
              </button>
            </div>
          )}

          {/*
           * Card — ALWAYS mounted in DOM so iframe audio never stops.
           * Draggable via dragHandleProps on the whole card.
           * When minimized: shrunk to 1×1px at bottom-left so iframe keeps playing.
           */}
          <div
            ref={ref}
            className="group fixed z-20"
            {...(!isMiniPlayerHidden ? dragHandleProps : {})}
            style={
              isMiniPlayerHidden
                ? {
                    bottom: "80px",
                    left: "16px",
                    width: 1,
                    height: 1,
                    opacity: 0.01,
                    pointerEvents: "none",
                    overflow: "hidden",
                  }
                : { ...cardPosStyle, ...dragHandleProps.style }
            }
          >
            {/* Card background — fades in on hover */}
            <div className="pointer-events-none absolute inset-0 rounded-xl bg-black/70 opacity-0 backdrop-blur-xl transition-opacity duration-300 group-hover:opacity-100" />

            <div
              className={`relative px-4 py-3 text-white ${embedInfo.type === "youtube" ? "w-[450px]" : "w-[350px]"}`}
            >
              {/* Header — hidden until hover */}
              <div className="mb-2 flex items-center justify-between opacity-0 transition-opacity duration-300 [pointer-events:none] group-hover:opacity-100 group-hover:[pointer-events:auto]">
                <span className="font-bold text-base">
                  {PLATFORM_LABEL[embedInfo.type]}
                </span>

                <div className="flex items-center gap-0.5">
                  <button
                    type="button"
                    onClick={() => setShowChange((v) => !v)}
                    className="flex items-center gap-1 rounded-md px-2 py-1 text-white/50 text-xs transition-all duration-200 hover:bg-white/10 hover:text-white active:scale-95"
                  >
                    <Music2 size={11} />
                    <span>Change</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsMiniPlayerHidden(true)}
                    title="Minimize"
                    className="flex size-6 items-center justify-center rounded-md text-white/50 transition-all duration-200 hover:bg-white/10 hover:text-white active:scale-95"
                  >
                    <ChevronDown size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={handleStop}
                    title="Stop"
                    className="flex size-6 items-center justify-center rounded-md text-white/50 transition-all duration-200 hover:bg-white/10 hover:text-white active:scale-95"
                  >
                    <X size={12} />
                  </button>
                </div>
              </div>

              {/* Inline URL input — slides in when showChange */}
              <div
                className={`overflow-hidden transition-all duration-300 ease-in-out ${
                  showChange ? "mb-2 max-h-12 opacity-100" : "max-h-0 opacity-0"
                }`}
              >
                <form
                  onSubmit={handleUrlSubmit}
                  className="flex items-center gap-1"
                >
                  <input
                    type="text"
                    value={inputUrl}
                    onChange={(e) => setInputUrl(e.target.value)}
                    placeholder="Paste URL..."
                    className="w-full rounded-lg bg-black/50 px-2 py-1.5 text-white text-xs placeholder-white/30 outline-none"
                  />
                  <button
                    type="submit"
                    title="Load"
                    className="shrink-0 rounded-md p-1.5 text-white/50 transition-all duration-200 hover:text-white active:scale-95"
                  >
                    <Check size={13} />
                  </button>
                </form>
              </div>

              {/* iframe */}
              <iframe
                key={embedInfo.src}
                src={embedInfo.src}
                title={`${embedInfo.type} player`}
                allow="autoplay; clipboard-write; encrypted-media; picture-in-picture"
                allowFullScreen
                className="rounded-2xl border-0"
                style={{
                  width: "100%",
                  height: IFRAME_HEIGHT[embedInfo.type],
                  display: "block",
                }}
              />
            </div>
          </div>
        </>
      )}
    </>
  );
}
