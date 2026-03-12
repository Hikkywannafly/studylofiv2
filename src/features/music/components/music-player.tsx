"use client";

import { Play, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { GlassButton } from "@/components/primitives";
import { Modal } from "@/components/studylofi/modal";
import { Input } from "@/components/ui/input";
import { useUIStore } from "@/hooks/use-ui-store";
import { cn } from "@/lib/utils";
import { useMusicStore } from "../hooks/use-music-store";
import { BrowseTab } from "./browse-tab";
import { HistoryTab } from "./history-tab";
import { NowPlayingTab } from "./now-playing-tab";

type TabId = "nowplaying" | "browse" | "history";

const TABS: { id: TabId; label: string }[] = [
  { id: "nowplaying", label: "Now Playing" },
  { id: "browse", label: "Browse" },
  { id: "history", label: "History" },
];

export function MusicPlayer() {
  const store = useMusicStore();
  const { isMusicSelectorOpen, toggleMusicSelector } = useUIStore();

  const [activeTab, setActiveTab] = useState<TabId>("browse");
  const [inputUrl, setInputUrl] = useState(store.youtubeUrl);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputUrl.trim()) return;
    if (inputUrl === store.youtubeUrl) {
      store.setIsPlaying(!store.isPlaying);
    } else {
      store.setYoutubeUrl(inputUrl.trim());
      store.setIsPlaying(true);
    }
    setActiveTab("nowplaying");
  };

  const handleSelectRecommended = (videoId: string) => {
    const url = `https://www.youtube.com/watch?v=${videoId}`;
    store.setYoutubeUrl(url);
    store.setIsPlaying(true);
    setInputUrl(url);
    setActiveTab("nowplaying");
  };

  const handleHistorySelect = (url: string) => {
    setInputUrl(url);
    store.setYoutubeUrl(url);
    store.setIsPlaying(true);
    setActiveTab("nowplaying");
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (store.uploadedMedia?.url.startsWith("blob:")) {
      URL.revokeObjectURL(store.uploadedMedia.url);
    }
    const url = URL.createObjectURL(file);
    store.setUploadedMedia({
      id: `media-${Date.now()}`,
      name: file.name,
      type: file.type.startsWith("video/") ? "video" : "audio",
      url,
      timestamp: Date.now(),
    });
    store.setIsPlaying(false);
    store.setCurrentTime(0);
    setActiveTab("nowplaying");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleClear = () => {
    if (store.uploadedMedia) {
      store.clearUploadedMedia();
    } else {
      store.setYoutubeUrl("");
      store.setIsPlaying(false);
      setInputUrl("");
    }
  };

  const handleVolumeChange = (vol: number) => {
    store.setVolume(vol);
    if (store.isMuted && vol > 0) store.setIsMuted(false);
  };

  return (
    <Modal
      isOpen={isMusicSelectorOpen}
      onClose={toggleMusicSelector}
      title="Music Player"
      description="Play music from YouTube, Spotify, Apple Music, or upload a file"
      maxWidth="4xl"
    >
      <div className="space-y-4">
        {/* URL input — always visible, single source of truth */}
        <form onSubmit={handleUrlSubmit} className="flex gap-2">
          <Input
            type="text"
            value={inputUrl}
            onChange={(e) => setInputUrl(e.target.value)}
            placeholder="Paste YouTube, Spotify, or Apple Music URL..."
            className="border-0 bg-white/5 text-white placeholder:text-white/30 focus-visible:ring-0"
          />
          <GlassButton type="submit" title="Play">
            <Play size={16} />
          </GlassButton>
          <label
            className="flex cursor-pointer items-center justify-center rounded-lg bg-white/10 px-3 transition-all duration-200 hover:bg-white/15 active:scale-95"
            title="Upload audio or video file"
          >
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              accept="audio/*,video/*"
              onChange={handleFileUpload}
            />
            <Upload size={16} className="text-white" />
          </label>
        </form>

        {/* Tabs */}
        <div className="flex gap-5">
          {TABS.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={cn(
                "font-semibold text-base capitalize transition-colors",
                activeTab === id
                  ? "text-white underline decoration-2 underline-offset-4"
                  : "text-white/40 hover:text-white/70",
              )}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Tab content — natural height, no fixed constraint */}
        <div className="scrollbar-thin scrollbar-track-transparent scrollbar-thumb-white/20 hover:scrollbar-thumb-white/30 h-[420px] overflow-y-auto pr-1">
          {activeTab === "nowplaying" && (
            <NowPlayingTab
              uploadedMedia={store.uploadedMedia}
              youtubeUrl={store.youtubeUrl}
              isPlaying={store.isPlaying}
              isMuted={store.isMuted}
              volume={store.volume}
              currentTime={store.currentTime}
              duration={store.duration}
              isLooping={store.isLooping}
              onClear={handleClear}
              onPlayPause={() => store.setIsPlaying(!store.isPlaying)}
              onSeek={(v) => store.setCurrentTime(v)}
              onVolumeChange={handleVolumeChange}
              onToggleMute={() => store.setIsMuted(!store.isMuted)}
              onToggleLoop={() => store.setIsLooping(!store.isLooping)}
            />
          )}

          {activeTab === "browse" && (
            <BrowseTab
              onSelectRecommended={handleSelectRecommended}
              currentVideoId={
                store.youtubeUrl.includes("youtube.com/watch?v=")
                  ? store.youtubeUrl.split("v=")[1]?.split("&")[0]
                  : undefined
              }
            />
          )}

          {activeTab === "history" && (
            <HistoryTab
              history={store.youtubeHistory}
              onSelect={handleHistorySelect}
              onRemove={store.removeFromHistory}
            />
          )}
        </div>
      </div>
    </Modal>
  );
}
