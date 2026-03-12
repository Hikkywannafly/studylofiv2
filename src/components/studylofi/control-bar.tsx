"use client";

import {
  Image as ImageIcon,
  Maximize,
  Music,
  Settings,
  Sparkles,
  StickyNote,
  Target,
  Volume2,
  Zap,
} from "lucide-react";
import type * as React from "react";
import { useState } from "react";
import { GlassButton } from "@/components/primitives";
import { DayNightToggle } from "@/components/studylofi/day-night-toggle";
import { EarlySponsorModal } from "@/components/studylofi/early-sponsor-modal";
import { useMusicStore } from "@/features/music/hooks/use-music-store";
import { useUIStore } from "@/hooks/use-ui-store";
import { cn } from "@/lib/utils";

interface ControlBarProps extends React.ComponentPropsWithoutRef<"div"> {}

interface ToolbarButtonProps {
  icon: React.ReactNode;
  onClick: () => void;
  title: string;
  isActive?: boolean;
}

function ToolbarButton({ icon, onClick, title, isActive }: ToolbarButtonProps) {
  return (
    <GlassButton
      onClick={onClick}
      title={title}
      aria-label={title}
      variant={isActive ? "active" : "default"}
    >
      {icon}
    </GlassButton>
  );
}

const NOTES = [
  { char: "♪", left: "15%", delay: "0s" },
  { char: "♫", left: "55%", delay: "0.75s" },
  { char: "♩", left: "85%", delay: "1.4s" },
];

export function ControlBar({ className, ...props }: ControlBarProps) {
  const [isEarlySponsorOpen, setIsEarlySponsorOpen] = useState(false);
  const { youtubeUrl, uploadedMedia, isPlaying } = useMusicStore();
  const isMusicActive = !!(youtubeUrl || (uploadedMedia && isPlaying));

  const {
    isSoundscapeMixerOpen,
    isMusicSelectorOpen,
    isSceneSelectorOpen,
    isEffectSelectorOpen,
    isTaskListOpen,
    isTimerSettingsOpen,
    isZenMode,
    isFocusMode,
    toggleSoundscapeMixer,
    toggleMusicSelector,
    toggleSceneSelector,
    toggleEffectSelector,
    toggleTaskList,
    toggleTimerSettings,
    toggleZenMode,
    toggleFocusMode,
  } = useUIStore();

  const showNotes = isMusicActive && !isMusicSelectorOpen;

  return (
    <div
      className={cn(
        "pointer-events-auto absolute right-0 bottom-0 left-0 z-10",
        "flex items-center justify-between gap-2",
        "px-4 py-4 sm:px-6 md:py-6",
        "transition-all duration-300 ease-in-out",
        className,
      )}
      {...props}
    >
      {/* Left Toolbar */}
      <div
        className="flex gap-2 sm:gap-3"
        role="toolbar"
        aria-label="Media controls"
      >
        <ToolbarButton
          icon={<Volume2 className="size-5" />}
          onClick={toggleSoundscapeMixer}
          title="Soundscape Mixer"
          isActive={isSoundscapeMixerOpen}
        />

        {/* Music button with floating note effect */}
        <div className="relative">
          <ToolbarButton
            icon={<Music className="size-5" />}
            onClick={toggleMusicSelector}
            title="Music Player"
            isActive={isMusicSelectorOpen || isMusicActive}
          />
          {showNotes &&
            NOTES.map((n) => (
              <span
                key={n.char}
                className="note-float absolute top-0 text-white/50 text-xs"
                style={{ left: n.left, animationDelay: n.delay }}
              >
                {n.char}
              </span>
            ))}
        </div>

        {/* Visual customization */}
        <div className="flex items-center gap-2 sm:gap-3">
          <ToolbarButton
            icon={<ImageIcon className="size-5" />}
            onClick={toggleSceneSelector}
            title="Change Scene"
            isActive={isSceneSelectorOpen}
          />
          <ToolbarButton
            icon={<Sparkles className="size-5" />}
            onClick={toggleEffectSelector}
            title="Background Effects"
            isActive={isEffectSelectorOpen}
          />
          <DayNightToggle />
        </div>

        <ToolbarButton
          icon={<StickyNote className="size-5" />}
          onClick={toggleTaskList}
          title="Tasks"
          isActive={isTaskListOpen}
        />
      </div>

      {/* Right Toolbar */}
      <div
        className="flex items-center gap-2 sm:gap-3"
        role="toolbar"
        aria-label="App controls"
      >
        <a
          href="https://discord.gg/Vfb8XxcGFe"
          target="_blank"
          rel="noopener noreferrer"
          title="Join our Discord"
          aria-label="Join our Discord"
          className={cn(
            "flex items-center gap-2 rounded-xl px-3 py-2",
            "bg-[#5865F2] text-white shadow-md",
            "transition-all duration-200 hover:bg-[#4752C4] hover:shadow-lg",
            "font-semibold text-xs tracking-wide",
          )}
        >
          {/* Discord Clyde logo */}
          <svg
            className="size-4 shrink-0"
            viewBox="0 0 127.14 96.36"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M107.7 8.07A105.15 105.15 0 0 0 81.47 0a72.06 72.06 0 0 0-3.36 6.83 97.68 97.68 0 0 0-29.11 0A72.37 72.37 0 0 0 45.64 0a105.89 105.89 0 0 0-26.25 8.09C2.79 32.65-1.71 56.6.54 80.21a105.73 105.73 0 0 0 32.17 16.15 77.7 77.7 0 0 0 6.89-11.11 68.42 68.42 0 0 1-10.85-5.18c.91-.66 1.8-1.34 2.66-2a75.57 75.57 0 0 0 64.32 0c.87.71 1.76 1.39 2.66 2a68.68 68.68 0 0 1-10.87 5.19 77 77 0 0 0 6.89 11.1 105.25 105.25 0 0 0 32.19-16.14c2.64-27.38-4.51-51.11-18.9-72.15zM42.45 65.69C36.18 65.69 31 60 31 53s5-12.74 11.43-12.74S54 46 53.89 53s-5.05 12.69-11.44 12.69zm42.24 0C78.41 65.69 73.25 60 73.25 53s5-12.74 11.44-12.74S96.23 46 96.12 53s-5.04 12.69-11.43 12.69z" />
          </svg>
          <span>Join now</span>
        </a>

        {/* Early Sponsor button */}
        <button
          type="button"
          onClick={() => setIsEarlySponsorOpen(true)}
          title="Early Sponsor — lock in beta pricing"
          aria-label="Early Sponsor"
          className={cn(
            "flex items-center gap-1.5 rounded-xl px-3 py-2",
            "bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-amber-500/20 shadow-md",
            "transition-all duration-200 hover:from-amber-400 hover:to-orange-400 hover:shadow-lg",
            "font-semibold text-xs tracking-wide",
          )}
        >
          <Zap className="size-3.5 shrink-0 fill-white" />
          <span>Early Sponsor</span>
        </button>

        <EarlySponsorModal
          isOpen={isEarlySponsorOpen}
          onClose={() => setIsEarlySponsorOpen(false)}
        />
        <ToolbarButton
          icon={<Settings className="size-5" />}
          onClick={toggleTimerSettings}
          title="Settings"
          isActive={isTimerSettingsOpen}
        />
        <ToolbarButton
          icon={<Target className="size-5" />}
          onClick={toggleFocusMode}
          title={isFocusMode ? "Focus Mode On" : "Focus Mode Off"}
          isActive={isFocusMode}
        />
        <ToolbarButton
          icon={<Maximize className="size-5" />}
          onClick={toggleZenMode}
          title="Zen Mode"
          isActive={isZenMode}
        />
      </div>
    </div>
  );
}
