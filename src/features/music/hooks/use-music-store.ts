"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useAuthStore } from "@/hooks/use-auth-store";
import { pushMusicHistoryToDb } from "@/lib/sync/sync-music";
import { MUSIC_STORAGE_KEYS } from "../constants";
import type { MusicPlayerState, UploadedMedia } from "../types";

interface MusicStore extends MusicPlayerState {
  // Controller references (not persisted)
  spotifyController: any | null;
  youtubeController: any | null;
  isMiniPlayerHidden: boolean;

  // Actions
  setYoutubeUrl: (url: string) => void;
  removeFromHistory: (url: string) => void;
  setUploadedMedia: (media: UploadedMedia | null) => void;
  clearUploadedMedia: () => void;
  setIsPlaying: (playing: boolean) => void;
  setVolume: (vol: number) => void;
  setIsMuted: (muted: boolean) => void;
  setCurrentTime: (time: number) => void;
  setDuration: (dur: number) => void;
  setIsLooping: (loop: boolean) => void;
  setSpotifyController: (controller: any) => void;
  setYoutubeController: (controller: any) => void;
  setIsMiniPlayerHidden: (hidden: boolean) => void;
}

export const useMusicStore = create<MusicStore>()(
  persist(
    (set, get) => ({
      // Initial State
      youtubeUrl: "",
      youtubeHistory: [],
      uploadedMedia: null,
      spotifyController: null,
      youtubeController: null,
      isMiniPlayerHidden: false,
      isPlaying: false,
      volume: 0.7,
      isMuted: false,
      currentTime: 0,
      duration: 0,
      isLooping: true,

      // Actions
      setYoutubeUrl: (url) => {
        const { youtubeHistory } = get();
        const newHistory = [
          url,
          ...youtubeHistory.filter((u) => u !== url),
        ].slice(0, 5);

        set({
          youtubeUrl: url,
          youtubeHistory: newHistory,
        });

        const userId = useAuthStore.getState().user?.id;
        if (userId) pushMusicHistoryToDb(url, userId).catch(console.error);
      },

      removeFromHistory: (url) => {
        set((state) => ({
          youtubeHistory: state.youtubeHistory.filter((u) => u !== url),
        }));
      },

      setUploadedMedia: (media) => {
        set({ uploadedMedia: media });
      },

      clearUploadedMedia: () => {
        const { uploadedMedia } = get();
        // Cleanup blob URL if exists
        if (uploadedMedia?.url.startsWith("blob:")) {
          URL.revokeObjectURL(uploadedMedia.url);
        }
        set({
          uploadedMedia: null,
          isPlaying: false,
          currentTime: 0,
          duration: 0,
        });
      },

      setIsPlaying: (playing) => set({ isPlaying: playing }),

      setVolume: (vol) => {
        set({ volume: vol });
        if (vol > 0) set({ isMuted: false });
      },

      setIsMuted: (muted) => set({ isMuted: muted }),

      setCurrentTime: (time) => set({ currentTime: time }),

      setDuration: (dur) => set({ duration: dur }),

      setIsLooping: (loop) => set({ isLooping: loop }),

      setSpotifyController: (controller) =>
        set({ spotifyController: controller }),

      setYoutubeController: (controller) =>
        set({ youtubeController: controller }),

      setIsMiniPlayerHidden: (hidden) => set({ isMiniPlayerHidden: hidden }),
    }),
    {
      name: MUSIC_STORAGE_KEYS.YOUTUBE_HISTORY,
      partialize: (state) => ({
        youtubeUrl: state.youtubeUrl,
        youtubeHistory: state.youtubeHistory,
        volume: state.volume,
        isLooping: state.isLooping,
      }),
    },
  ),
);
