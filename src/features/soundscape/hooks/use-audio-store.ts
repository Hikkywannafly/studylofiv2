"use client";

import { useEffect, useRef, useState } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useAuthStore } from "@/hooks/use-auth-store";
import {
  deletePresetFromDb,
  upsertPresetToDb,
} from "@/lib/sync/sync-soundscape";
import { DEFAULT_SOUNDS, SOUNDSCAPE_STORAGE_KEYS } from "../constants";
import type { SoundPreset, SoundState, Track } from "../types";

interface AudioStore {
  // Soundscape State
  soundStates: SoundState[];
  soundPresets: SoundPreset[];
  globalVolume: number; // 0-1 scale
  isPaused: boolean;

  // Music State (legacy, keeping for compatibility)
  currentTrack: Track | null;
  isPlaying: boolean;
  volume: number;
  currentTime: number;

  // Soundscape Actions
  toggleSound: (id: string) => void;
  toggleSoundMute: (id: string) => void;
  setSoundVolume: (id: string, volume: number) => void;
  setGlobalVolume: (volume: number) => void;
  setPaused: (paused: boolean) => void;
  deactivateAllSounds: () => void;
  savePreset: (name: string) => void;
  loadPreset: (presetId: string) => void;
  deletePreset: (presetId: string) => void;

  // Music Actions (legacy)
  setCurrentTrack: (track: Track | null) => void;
  setIsPlaying: (isPlaying: boolean) => void;
  setVolume: (volume: number) => void;
  setCurrentTime: (time: number) => void;
}

// Initialize default sound states
const initializeSoundStates = (): SoundState[] => {
  return DEFAULT_SOUNDS.map((sound) => ({
    id: sound.id,
    volume: 0.5,
    isPlaying: false,
    isMuted: false,
  }));
};

export const useAudioStore = create<AudioStore>()(
  persist(
    (set, get) => ({
      // Initial State
      soundStates: initializeSoundStates(),
      soundPresets: [],
      globalVolume: 1,
      isPaused: false,
      currentTrack: null,
      isPlaying: false,
      volume: 70,
      currentTime: 0,

      // Soundscape Actions
      toggleSound: (id) => {
        set((state) => ({
          soundStates: state.soundStates.map((s) =>
            s.id === id ? { ...s, isPlaying: !s.isPlaying, isMuted: false } : s,
          ),
        }));
      },

      toggleSoundMute: (id) => {
        set((state) => ({
          soundStates: state.soundStates.map((s) =>
            s.id === id && s.isPlaying ? { ...s, isMuted: !s.isMuted } : s,
          ),
        }));
      },

      setSoundVolume: (id, volume) => {
        set((state) => ({
          soundStates: state.soundStates.map((s) =>
            s.id === id ? { ...s, volume } : s,
          ),
        }));
      },

      setGlobalVolume: (volume) => {
        set({ globalVolume: volume });
      },

      setPaused: (paused) => {
        set({ isPaused: paused });
      },

      deactivateAllSounds: () => {
        set((state) => ({
          soundStates: state.soundStates.map((s) => ({
            ...s,
            isPlaying: false,
            isMuted: false,
          })),
        }));
      },

      savePreset: (name) => {
        const { soundStates } = get();
        const activeSounds = soundStates.filter((s) => s.isPlaying);

        if (activeSounds.length === 0) return;

        const newPreset: SoundPreset = {
          id: `preset-${Date.now()}`,
          name,
          soundscapes: activeSounds.map((s) => ({
            id: s.id,
            volume: Math.round(s.volume * 100), // Convert to 0-100 scale for storage
          })),
        };

        set((state) => ({
          soundPresets: [...state.soundPresets, newPreset],
        }));

        const userId = useAuthStore.getState().user?.id;
        if (userId) upsertPresetToDb(newPreset, userId).catch(console.error);
      },

      loadPreset: (presetId) => {
        const { soundPresets } = get();
        const preset = soundPresets.find((p) => p.id === presetId);
        if (!preset) return;

        set((state) => ({
          soundStates: state.soundStates.map((s) => {
            const presetSound = preset.soundscapes.find((ps) => ps.id === s.id);
            if (presetSound) {
              return {
                ...s,
                isPlaying: true,
                volume: presetSound.volume / 100, // Convert from 0-100 to 0-1
              };
            }
            return { ...s, isPlaying: false };
          }),
        }));
      },

      deletePreset: (presetId) => {
        set((state) => ({
          soundPresets: state.soundPresets.filter((p) => p.id !== presetId),
        }));

        const userId = useAuthStore.getState().user?.id;
        if (userId) deletePresetFromDb(presetId).catch(console.error);
      },

      // Music Actions (legacy)
      setCurrentTrack: (track) => set({ currentTrack: track }),
      setIsPlaying: (isPlaying) => set({ isPlaying }),
      setVolume: (volume) => set({ volume }),
      setCurrentTime: (time) => set({ currentTime: time }),
    }),
    {
      name: SOUNDSCAPE_STORAGE_KEYS.SOUND_STATES,
      partialize: (state) => ({
        soundStates: state.soundStates,
        soundPresets: state.soundPresets,
        globalVolume: state.globalVolume,
        volume: state.volume,
      }),
    },
  ),
);

// Custom hook for managing audio playback
export function useAudioPlayback() {
  const { soundStates, globalVolume, isPaused } = useAudioStore();
  const audioRefs = useRef<Record<string, HTMLAudioElement>>({});
  const [loadingSounds, setLoadingSounds] = useState<Set<string>>(new Set());

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      Object.values(audioRefs.current).forEach((audio) => {
        audio.pause();
        audio.src = "";
      });
      audioRefs.current = {};
    };
  }, []);

  // Handle pause/resume
  useEffect(() => {
    Object.values(audioRefs.current).forEach((audio) => {
      if (isPaused) {
        audio.pause();
      } else {
        const soundState = soundStates.find(
          (s) => audioRefs.current[s.id] === audio && s.isPlaying,
        );
        if (soundState) {
          audio.play().catch(() => {});
        }
      }
    });
  }, [isPaused, soundStates]);

  // Handle global volume changes
  useEffect(() => {
    Object.entries(audioRefs.current).forEach(([id, audio]) => {
      const soundState = soundStates.find((s) => s.id === id);
      if (soundState) {
        audio.volume = soundState.isMuted
          ? 0
          : soundState.volume * globalVolume;
      }
    });
  }, [globalVolume, soundStates]);

  // Handle individual sound playback
  useEffect(() => {
    if (isPaused) return;

    DEFAULT_SOUNDS.forEach(async (sound) => {
      const soundState = soundStates.find((s) => s.id === sound.id);
      if (!soundState) return;

      if (soundState.isPlaying) {
        // Load audio if not already loaded
        if (!audioRefs.current[sound.id]) {
          setLoadingSounds((prev) => new Set([...prev, sound.id]));

          try {
            const url = typeof sound.url === "string" ? sound.url : "";
            const audio = new Audio(url);
            audio.loop = true;
            audio.volume = soundState.volume * globalVolume;

            await new Promise<void>((resolve, reject) => {
              audio.addEventListener("canplaythrough", () => resolve(), {
                once: true,
              });
              audio.addEventListener("error", () => reject(), { once: true });
              audio.load();
            });

            audioRefs.current[sound.id] = audio;
          } catch (error) {
            console.error(`Failed to load sound: ${sound.name}`, error);
          } finally {
            setLoadingSounds((prev) => {
              const next = new Set(prev);
              next.delete(sound.id);
              return next;
            });
          }
        }

        // Play if loaded
        const audio = audioRefs.current[sound.id];
        if (audio?.paused) {
          audio.volume = soundState.isMuted
            ? 0
            : soundState.volume * globalVolume;
          audio.play().catch((_error) => {});
        }
      } else if (audioRefs.current[sound.id]) {
        // Stop this sound
        audioRefs.current[sound.id].pause();
      }
    });
  }, [soundStates, globalVolume, isPaused]);

  return { loadingSounds };
}
