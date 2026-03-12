"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useMusicStore } from "./use-music-store";

// ─── Minimal YT IFrame API types ───────────────────────────────────────────

interface YTPlayer {
  playVideo(): void;
  pauseVideo(): void;
  setVolume(volume: number): void; // 0-100
  getDuration(): number;
  getCurrentTime(): number;
  loadVideoById(videoId: string): void;
  seekTo(seconds: number, allowSeekAhead: boolean): void;
  destroy(): void;
}

interface YTPlayerEvent {
  target: YTPlayer;
  data: number;
}

interface YTPlayerOptions {
  width?: number | string;
  height?: number | string;
  videoId?: string;
  playerVars?: Record<string, number | string>;
  events?: {
    onReady?: (e: { target: YTPlayer }) => void;
    onStateChange?: (e: YTPlayerEvent) => void;
    onError?: (e: { data: number }) => void;
  };
}

declare global {
  interface Window {
    YT?: {
      Player: new (
        element: HTMLElement | string,
        options: YTPlayerOptions,
      ) => YTPlayer;
      PlayerState: {
        UNSTARTED: -1;
        ENDED: 0;
        PLAYING: 1;
        PAUSED: 2;
        BUFFERING: 3;
        CUED: 5;
      };
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

// ─── Hook ──────────────────────────────────────────────────────────────────

export interface UseYouTubePlayerReturn {
  containerRef: React.RefObject<HTMLDivElement | null>;
  isReady: boolean;
  isApiLoaded: boolean;
  loadVideo: (videoId: string) => void;
  play: () => void;
  pause: () => void;
  setVolume: (volume: number) => void; // 0-1 scale (converts to 0-100 internally)
  seek: (seconds: number) => void;
}

export function useYouTubePlayer(): UseYouTubePlayerReturn {
  const [isApiLoaded, setIsApiLoaded] = useState(false);
  const [isReady, setIsReady] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayer | null>(null);
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null);
  // Store the last loaded videoId so we can re-loop it on ENDED
  const currentVideoIdRef = useRef<string>("");

  // ─── Stop progress polling ────────────────────────────────────────────
  const stopPolling = useCallback(() => {
    if (pollingRef.current) {
      clearInterval(pollingRef.current);
      pollingRef.current = null;
    }
  }, []);

  // ─── Start progress polling (500ms) ──────────────────────────────────
  const startPolling = useCallback(() => {
    stopPolling();
    pollingRef.current = setInterval(() => {
      if (!playerRef.current) return;
      const { setCurrentTime, setDuration } = useMusicStore.getState();
      try {
        setCurrentTime(playerRef.current.getCurrentTime());
        setDuration(playerRef.current.getDuration());
      } catch {
        // Player may not be ready yet
      }
    }, 500);
  }, [stopPolling]);

  // ─── State change handler ─────────────────────────────────────────────
  // Uses getState() to avoid stale closures inside the callback
  const handleStateChange = useCallback(
    (event: YTPlayerEvent) => {
      const { setIsPlaying, isLooping } = useMusicStore.getState();

      switch (event.data) {
        case 1: // PLAYING
          setIsPlaying(true);
          startPolling();
          break;
        case 2: // PAUSED
          setIsPlaying(false);
          stopPolling();
          break;
        case 0: // ENDED
          stopPolling();
          if (isLooping && currentVideoIdRef.current) {
            // YT playerVars.loop requires playlist param (known quirk) — handle via API instead
            playerRef.current?.loadVideoById(currentVideoIdRef.current);
          } else {
            setIsPlaying(false);
          }
          break;
        default:
          break;
      }
    },
    [startPolling, stopPolling],
  );

  // ─── Step 1: Load YouTube IFrame API script (runs once, idempotent) ──
  useEffect(() => {
    if (typeof window === "undefined") return;

    // Already loaded
    if (window.YT?.Player) {
      setIsApiLoaded(true);
      return;
    }

    // Chain callback safely if another instance already registered it
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prev?.();
      setIsApiLoaded(true);
    };

    // Inject script only once
    if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
      const script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      document.body.appendChild(script);
    }
  }, []);

  // ─── Step 2: Init player when API ready + container mounted ──────────
  useEffect(() => {
    if (!(isApiLoaded && window.YT?.Player && containerRef.current)) return;
    if (playerRef.current) return; // already initialized

    playerRef.current = new window.YT.Player(containerRef.current, {
      width: 1,
      height: 1,
      videoId: "",
      playerVars: {
        autoplay: 0,
        controls: 0,
        rel: 0,
        modestbranding: 1,
      },
      events: {
        onReady: () => setIsReady(true),
        onStateChange: handleStateChange,
        onError: (e) => console.error("YouTube player error:", e.data),
      },
    });

    return () => {
      stopPolling();
      playerRef.current?.destroy();
      playerRef.current = null;
      setIsReady(false);
    };
  }, [isApiLoaded, handleStateChange, stopPolling]);

  // ─── Cleanup polling on unmount ───────────────────────────────────────
  useEffect(() => {
    return () => stopPolling();
  }, [stopPolling]);

  // ─── Exposed controls ─────────────────────────────────────────────────

  const loadVideo = useCallback((videoId: string) => {
    if (!playerRef.current) return;
    currentVideoIdRef.current = videoId;
    playerRef.current.loadVideoById(videoId);
  }, []);

  const play = useCallback(() => {
    playerRef.current?.playVideo();
  }, []);

  const pause = useCallback(() => {
    playerRef.current?.pauseVideo();
  }, []);

  const setVolume = useCallback((volume: number) => {
    // Store uses 0-1 scale; YT API uses 0-100
    playerRef.current?.setVolume(
      Math.round(Math.max(0, Math.min(1, volume)) * 100),
    );
  }, []);

  const seek = useCallback((seconds: number) => {
    playerRef.current?.seekTo(seconds, true);
  }, []);

  return {
    containerRef,
    isReady,
    isApiLoaded,
    loadVideo,
    play,
    pause,
    setVolume,
    seek,
  };
}
