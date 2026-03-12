// Soundscape Types
export interface Soundscape {
  id: string;
  name: string;
  emoji: string;
  audioUrl: string;
  volume: number; // 0-100
  isActive: boolean;
  isPremium?: boolean;
  category?: string;
}

export interface SoundPreset {
  id: string;
  name: string;
  soundscapes: {
    id: string;
    volume: number;
  }[];
}

// For individual sound playing state (used in enhanced mixer)
export interface SoundState {
  id: string;
  volume: number; // 0-1 scale
  isPlaying: boolean;
  isMuted: boolean; // Temporary mute without stopping
}

// Enhanced sound track interface (matches iFocus pattern)
export interface SoundTrack {
  id: string;
  emoji: string;
  name: string;
  url: string | (() => Promise<unknown>);
  category: string;
}

// Music Player Types
export interface UploadedMedia {
  id: string;
  name: string;
  type: "audio" | "video";
  url: string;
  timestamp: number;
}

export interface YtMusic {
  id: string;
  videoId: string;
  title: string;
  thumbnailUrl: string;
  category: string;
}

// Legacy types (keeping for backward compatibility)
export interface Playlist {
  id: string;
  name: string;
  description: string;
  author: string;
  coverUrl: string;
  tracks: Track[];
}

export interface Track {
  id: string;
  title: string;
  artist: string;
  url: string;
  duration: number; // seconds
}
