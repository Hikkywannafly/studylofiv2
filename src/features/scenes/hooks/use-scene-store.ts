import { create } from "zustand";
import { persist } from "zustand/middleware";
import { SCENE_STORAGE_KEYS } from "../constants";
import { SCENES } from "../data/scenes";
import type { EffectType } from "../types";

interface SceneStore {
  // State
  currentSceneId: string;
  currentEffectId: EffectType;
  isDayMode: boolean;
  isLoading: boolean;
  sceneBrightness: number; // 0–150, default 65
  sceneContrast: number; // 50–150, default 100
  sceneSaturation: number; // 0–200, default 90
  sceneBlur: number; // 0–8px, default 0
  sceneVignette: number; // 0–80, default 20

  // Actions
  setScene: (sceneId: string) => void;
  setEffect: (effectId: EffectType) => void;
  toggleDayNight: () => void;
  setIsLoading: (isLoading: boolean) => void;
  setSceneBrightness: (v: number) => void;
  setSceneContrast: (v: number) => void;
  setSceneSaturation: (v: number) => void;
  setSceneBlur: (v: number) => void;
  setSceneVignette: (v: number) => void;
}

export const useSceneStore = create<SceneStore>()(
  persist(
    (set) => ({
      // Initial State
      currentSceneId: SCENES[0].id, // Default to first scene (bedroom)
      currentEffectId: "none",
      isDayMode: true,
      isLoading: false,
      sceneBrightness: 65,
      sceneContrast: 100,
      sceneSaturation: 90,
      sceneBlur: 0,
      sceneVignette: 20,

      // Actions
      setScene: (sceneId) => {
        set({ currentSceneId: sceneId, isLoading: true });
      },
      setEffect: (effectId) => {
        set({ currentEffectId: effectId });
      },

      toggleDayNight: () => {
        set((state) => ({ isDayMode: !state.isDayMode }));
      },

      setIsLoading: (isLoading) => {
        set({ isLoading });
      },

      setSceneBrightness: (v) => set({ sceneBrightness: v }),
      setSceneContrast: (v) => set({ sceneContrast: v }),
      setSceneSaturation: (v) => set({ sceneSaturation: v }),
      setSceneBlur: (v) => set({ sceneBlur: v }),
      setSceneVignette: (v) => set({ sceneVignette: v }),
    }),
    {
      name: SCENE_STORAGE_KEYS.CURRENT_SCENE,
      partialize: (state) => ({
        currentSceneId: state.currentSceneId,
        currentEffectId: state.currentEffectId,
        isDayMode: state.isDayMode,
        sceneBrightness: state.sceneBrightness,
        sceneContrast: state.sceneContrast,
        sceneSaturation: state.sceneSaturation,
        sceneBlur: state.sceneBlur,
        sceneVignette: state.sceneVignette,
      }),
    },
  ),
);
