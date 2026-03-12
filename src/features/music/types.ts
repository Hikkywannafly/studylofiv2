// Music Player Types

export interface UploadedMedia {
  id: string;
  name: string;
  type: "audio" | "video";
  url: string;
  timestamp: number;
}

export interface MusicPlayerState {
  youtubeUrl: string;
  youtubeHistory: string[];
  uploadedMedia: UploadedMedia | null;
  isPlaying: boolean;
  volume: number;
  isMuted: boolean;
  currentTime: number;
  duration: number;
  isLooping: boolean;
}

export interface EmbedInfo {
  type: "youtube" | "spotify" | "apple";
  src: string;
}
