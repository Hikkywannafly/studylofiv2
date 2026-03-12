"use client";

import { useEffect, useRef, useState } from "react";
import { useMusicStore } from "./use-music-store";

// Spotify iFrame API types
interface SpotifyIframeApi {
  createController: (
    element: HTMLElement,
    options: any,
    callback: (controller: SpotifyController) => void,
  ) => void;
}

interface SpotifyController {
  loadUri: (uri: string) => Promise<void>;
  play: () => Promise<void>;
  pause: () => Promise<void>;
  resume: () => Promise<void>;
  togglePlay: () => Promise<void>;
  seek: (position: number) => Promise<void>;
  destroy: () => void;
  addListener: (event: string, callback: (data: any) => void) => void;
  removeListener: (event: string) => void;
}

declare global {
  interface Window {
    onSpotifyIframeApiReady?: (IFrameAPI: SpotifyIframeApi) => void;
    Spotify?: SpotifyIframeApi;
  }
}

export function useSpotifyController() {
  const [controller, setController] = useState<SpotifyController | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [isApiLoaded, setIsApiLoaded] = useState(false);
  const embedElementRef = useRef<HTMLDivElement | null>(null);
  const { setIsPlaying, setCurrentTime, setDuration } = useMusicStore();

  // Load Spotify iFrame API script
  useEffect(() => {
    if (typeof window === "undefined") return;

    // Check if script already exists
    if (document.querySelector('script[src*="spotify-player"]')) {
      if (window.Spotify) {
        setIsApiLoaded(true);
      }
      return;
    }

    const script = document.createElement("script");
    script.src = "https://open.spotify.com/embed/iframe-api/v1";
    script.async = true;

    window.onSpotifyIframeApiReady = (IFrameAPI) => {
      window.Spotify = IFrameAPI;
      setIsApiLoaded(true);
    };

    document.body.appendChild(script);

    return () => {
      // Cleanup on unmount
      if (controller) {
        controller.destroy();
      }
    };
  }, [controller]);

  // Create controller when API is loaded and element is ready
  useEffect(() => {
    if (
      !(isApiLoaded && window.Spotify && embedElementRef.current) ||
      controller
    ) {
      return;
    }

    const options = {
      width: "100%",
      height: "352",
      uri: "", // Will be set when loading a track
    };

    window.Spotify.createController(
      embedElementRef.current,
      options,
      (EmbedController) => {
        setController(EmbedController);

        // Add event listeners
        EmbedController.addListener("ready", () => {
          setIsReady(true);
        });

        EmbedController.addListener("playback_update", (e: any) => {
          setIsPlaying(!e.data.isPaused);
          setCurrentTime(e.data.position / 1000); // Convert ms to seconds
          setDuration(e.data.duration / 1000);
        });
      },
    );
  }, [isApiLoaded, controller, setIsPlaying, setCurrentTime, setDuration]);

  const loadTrack = async (spotifyUrl: string) => {
    if (!(controller && isReady)) {
      console.warn("Spotify controller not ready");
      return;
    }

    try {
      // Convert URL to URI
      const uri = convertUrlToUri(spotifyUrl);
      if (!uri) {
        console.error("Invalid Spotify URL");
        return;
      }

      await controller.loadUri(uri);
      await controller.play();
    } catch (error) {
      console.error("Error loading Spotify track:", error);
    }
  };

  const play = async () => {
    if (!(controller && isReady)) return;
    try {
      await controller.play();
    } catch (error) {
      console.error("Error playing:", error);
    }
  };

  const pause = async () => {
    if (!(controller && isReady)) return;
    try {
      await controller.pause();
    } catch (error) {
      console.error("Error pausing:", error);
    }
  };

  const togglePlay = async () => {
    if (!(controller && isReady)) return;
    try {
      await controller.togglePlay();
    } catch (error) {
      console.error("Error toggling play:", error);
    }
  };

  const seek = async (positionSeconds: number) => {
    if (!(controller && isReady)) return;
    try {
      await controller.seek(positionSeconds * 1000); // Convert to ms
    } catch (error) {
      console.error("Error seeking:", error);
    }
  };

  return {
    embedElementRef,
    controller,
    isReady,
    isApiLoaded,
    loadTrack,
    play,
    pause,
    togglePlay,
    seek,
  };
}

// Helper function to convert Spotify URL to URI
function convertUrlToUri(url: string): string | null {
  if (!url) return null;

  // If already a URI, return it
  if (url.startsWith("spotify:")) return url;

  // Extract from URL
  // Format: https://open.spotify.com/track/TRACK_ID or /album/ALBUM_ID or /playlist/PLAYLIST_ID
  const match = url.match(
    /spotify\.com\/(track|album|playlist|episode)\/([a-zA-Z0-9]+)/,
  );
  if (!match) return null;

  const [, type, id] = match;
  return `spotify:${type}:${id}`;
}
