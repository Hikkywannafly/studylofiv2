import { create } from "zustand";
import type { UIState } from "../types/ui";

interface UIStore extends UIState {
  // Actions
  toggleTaskList: () => void;
  toggleStatsModal: () => void;
  toggleSoundscapeMixer: () => void;
  toggleMusicSelector: () => void;
  toggleSceneSelector: () => void;
  toggleEffectSelector: () => void;
  toggleTimerSettings: () => void;
  toggleZenMode: () => void;
  setZenMode: (value: boolean) => void;
  toggleFocusMode: () => void;
  setFocusMode: (value: boolean) => void;
  toggleAuthModal: () => void;
  openAuthModal: () => void;
  toggleRoomBrowser: () => void;
  toggleLeaderboard: () => void;
  toggleProfile: () => void;
  closeAllModals: () => void;
}

export const useUIStore = create<UIStore>((set) => ({
  // Initial State
  isTaskListOpen: false,
  isStatsModalOpen: false,
  isSoundscapeMixerOpen: false,
  isMusicSelectorOpen: false,
  isSceneSelectorOpen: false,
  isEffectSelectorOpen: false,
  isTimerSettingsOpen: false,
  isZenMode: false,
  isFocusMode: false,
  isAuthModalOpen: false,
  isRoomBrowserOpen: false,
  isLeaderboardOpen: false,
  isProfileOpen: false,

  // Actions
  toggleTaskList: () =>
    set((state) => ({ isTaskListOpen: !state.isTaskListOpen })),
  toggleStatsModal: () =>
    set((state) => ({ isStatsModalOpen: !state.isStatsModalOpen })),
  toggleSoundscapeMixer: () =>
    set((state) => ({ isSoundscapeMixerOpen: !state.isSoundscapeMixerOpen })),
  toggleMusicSelector: () =>
    set((state) => ({ isMusicSelectorOpen: !state.isMusicSelectorOpen })),
  toggleSceneSelector: () =>
    set((state) => ({ isSceneSelectorOpen: !state.isSceneSelectorOpen })),
  toggleEffectSelector: () =>
    set((state) => ({ isEffectSelectorOpen: !state.isEffectSelectorOpen })),
  toggleTimerSettings: () =>
    set((state) => ({ isTimerSettingsOpen: !state.isTimerSettingsOpen })),
  toggleZenMode: () => set((state) => ({ isZenMode: !state.isZenMode })),
  setZenMode: (value) => set({ isZenMode: value }),
  toggleFocusMode: () => set((state) => ({ isFocusMode: !state.isFocusMode })),
  setFocusMode: (value) => set({ isFocusMode: value }),
  toggleAuthModal: () =>
    set((state) => ({ isAuthModalOpen: !state.isAuthModalOpen })),
  openAuthModal: () => set({ isAuthModalOpen: true }),
  toggleRoomBrowser: () =>
    set((state) => ({ isRoomBrowserOpen: !state.isRoomBrowserOpen })),
  toggleLeaderboard: () =>
    set((state) => ({ isLeaderboardOpen: !state.isLeaderboardOpen })),
  toggleProfile: () =>
    set((state) => ({ isProfileOpen: !state.isProfileOpen })),
  closeAllModals: () =>
    set({
      isStatsModalOpen: false,
      isSoundscapeMixerOpen: false,
      isMusicSelectorOpen: false,
      isSceneSelectorOpen: false,
      isEffectSelectorOpen: false,
      isTimerSettingsOpen: false,
      isAuthModalOpen: false,
      isRoomBrowserOpen: false,
      isLeaderboardOpen: false,
      isProfileOpen: false,
    }),
}));
