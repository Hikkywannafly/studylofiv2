"use client";

import { useCallback } from "react";
import type { NotificationSoundId } from "../constants";
import { playClickSound, playNotificationSound } from "../lib/sound-effects";

export interface UseTimerAudioReturn {
  playNotification: (soundId: NotificationSoundId, volume: number) => void;
  playClick: (volume?: number) => void;
}

/**
 * Custom hook for managing timer audio — click feedback + notification sounds.
 * Uses Web Audio API synthesis (no external files needed).
 */
export function useTimerAudio(): UseTimerAudioReturn {
  const playNotification = useCallback(
    (soundId: NotificationSoundId, volume: number) => {
      playNotificationSound(soundId, volume);
    },
    [],
  );

  const playClick = useCallback((volume = 0.3) => {
    playClickSound(volume);
  }, []);

  return { playNotification, playClick };
}
