import { create } from "zustand";

interface RoomStore {
  currentRoomId: string | null;
  setCurrentRoomId: (id: string | null) => void;
  reset: () => void;
}

export const useRoomStore = create<RoomStore>((set) => ({
  currentRoomId: null,
  setCurrentRoomId: (id) => set({ currentRoomId: id }),
  reset: () => set({ currentRoomId: null }),
}));
