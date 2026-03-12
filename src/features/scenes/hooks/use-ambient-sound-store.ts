import { create } from "zustand";
import { AMBIENT_SOUNDS } from "../data/ambient-sounds";

interface ActiveSound {
  hotspotId: string;
  soundId: string;
  volume: number; // 0-100
  audioElement: HTMLAudioElement;
}

interface AmbientSoundStore {
  // State
  activeSounds: Map<string, ActiveSound>;
  masterVolume: number; // 0-100

  // Actions
  toggleSound: (
    hotspotId: string,
    soundId: string,
    defaultVolume?: number,
  ) => void;
  setVolume: (hotspotId: string, volume: number) => void;
  setMasterVolume: (volume: number) => void;
  stopSound: (hotspotId: string) => void;
  stopAllSounds: () => void;

  // Helpers
  isSoundActive: (hotspotId: string) => boolean;
  getSoundVolume: (hotspotId: string) => number;
}

export const useAmbientSoundStore = create<AmbientSoundStore>((set, get) => ({
  activeSounds: new Map(),
  masterVolume: 75,

  toggleSound: (hotspotId, soundId, defaultVolume = 50) => {
    const { activeSounds } = get();

    if (activeSounds.has(hotspotId)) {
      // Stop sound
      const sound = activeSounds.get(hotspotId);
      if (sound?.audioElement) {
        sound.audioElement.pause();
        sound.audioElement.currentTime = 0;
      }
      activeSounds.delete(hotspotId);
      set({ activeSounds: new Map(activeSounds) });
    } else {
      // Start sound
      const ambientSound = AMBIENT_SOUNDS.find((s) => s.id === soundId);
      if (!ambientSound) return;

      const audio = new Audio(ambientSound.audioUrl);
      audio.loop = true;
      audio.volume = (defaultVolume / 100) * (get().masterVolume / 100);

      // Play audio
      audio.play().catch((error) => {
        console.error("Failed to play audio:", error);
      });

      activeSounds.set(hotspotId, {
        hotspotId,
        soundId,
        volume: defaultVolume,
        audioElement: audio,
      });

      set({ activeSounds: new Map(activeSounds) });
    }
  },

  setVolume: (hotspotId, volume) => {
    const { activeSounds, masterVolume } = get();
    const sound = activeSounds.get(hotspotId);

    if (sound?.audioElement) {
      sound.volume = volume;
      sound.audioElement.volume = (volume / 100) * (masterVolume / 100);
      set({ activeSounds: new Map(activeSounds) });
    }
  },

  setMasterVolume: (volume) => {
    const { activeSounds } = get();

    // Update all active sounds
    for (const sound of activeSounds.values()) {
      if (sound.audioElement) {
        sound.audioElement.volume = (sound.volume / 100) * (volume / 100);
      }
    }

    set({ masterVolume: volume });
  },

  stopSound: (hotspotId) => {
    const { activeSounds } = get();
    const sound = activeSounds.get(hotspotId);

    if (sound?.audioElement) {
      sound.audioElement.pause();
      sound.audioElement.currentTime = 0;
    }

    activeSounds.delete(hotspotId);
    set({ activeSounds: new Map(activeSounds) });
  },

  stopAllSounds: () => {
    const { activeSounds } = get();

    for (const sound of activeSounds.values()) {
      if (sound.audioElement) {
        sound.audioElement.pause();
        sound.audioElement.currentTime = 0;
      }
    }

    set({ activeSounds: new Map() });
  },

  isSoundActive: (hotspotId) => {
    return get().activeSounds.has(hotspotId);
  },

  getSoundVolume: (hotspotId) => {
    return get().activeSounds.get(hotspotId)?.volume ?? 0;
  },
}));
