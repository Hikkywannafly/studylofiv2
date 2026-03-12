"use client";

import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "studylofi_beta_seen";

export function BetaHubPopup() {
  const [isVisible, setIsVisible] = useState(false);
  const [isAnimatingOut, setIsAnimatingOut] = useState(false);

  useEffect(() => {
    const seen = localStorage.getItem(STORAGE_KEY);
    if (seen) return;

    const timer = setTimeout(() => setIsVisible(true), 1500);
    return () => clearTimeout(timer);
  }, []);

  const handleClose = () => {
    setIsAnimatingOut(true);
    setTimeout(() => {
      setIsVisible(false);
      localStorage.setItem(STORAGE_KEY, "true");
    }, 300);
  };

  if (!isVisible) return null;

  return (
    <div
      className={cn(
        "pointer-events-auto fixed inset-0 z-50 flex items-end justify-center pb-8 sm:items-center sm:pb-0",
        "bg-black/40 backdrop-blur-sm",
        isAnimatingOut ? "animate-fade-out" : "animate-fade-in",
      )}
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") handleClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Beta announcement"
    >
      <div
        className={cn(
          "relative mx-4 w-full max-w-lg overflow-hidden rounded-2xl",
          "border border-white/10 bg-black/90 shadow-2xl backdrop-blur-xl",
          isAnimatingOut ? "animate-slide-down" : "animate-slide-up",
        )}
      >
        {/* Close button */}
        <button
          type="button"
          onClick={handleClose}
          className="absolute top-3 right-3 rounded-lg p-1.5 text-white/40 transition-colors hover:bg-white/10 hover:text-white"
          aria-label="Close"
        >
          <X className="size-4" />
        </button>

        <div className="px-6 pt-5 pb-6">
          {/* Badge */}
          <div className="mb-4 flex items-center gap-2">
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1",
                "bg-purple-500/20 font-bold text-purple-300 text-xs uppercase tracking-widest",
              )}
            >
              <span className="size-1.5 animate-pulse rounded-full bg-purple-400" />
              Beta
            </span>
          </div>

          {/* Title */}
          <h2 className="mb-2 font-bold text-2xl text-white">
            Welcome to StudyLofi Beta 🎉
          </h2>

          {/* Description */}
          <p className="mb-1 text-white/60 leading-relaxed">
            You're one of the first to experience StudyLofi! The app is actively
            being developed — expect new features, bug fixes, and improvements
            every week.
          </p>
          <p className="mb-5 text-white/60 leading-relaxed">
            Join our Discord to share feedback, report bugs, and shape the
            future of StudyLofi.
          </p>

          {/* Preview features list */}
          <div className="mb-5 divide-y divide-white/5 rounded-xl bg-white/5 px-4 py-3">
            {[
              { emoji: "🎵", text: "Music & ambient soundscape mixer" },
              { emoji: "🍅", text: "Pomodoro timer with custom modes" },
              { emoji: "📊", text: "XP, streaks & leaderboard (coming soon)" },
              { emoji: "🏠", text: "Study rooms & co-working (coming soon)" },
            ].map((item) => (
              <div key={item.text} className="flex items-center gap-3 py-2.5">
                <span className="text-lg">{item.emoji}</span>
                <span className="text-white/70">{item.text}</span>
              </div>
            ))}
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-2">
            <a
              href="https://discord.gg/Vfb8XxcGFe"
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleClose}
              className={cn(
                "flex w-full items-center justify-center gap-2 rounded-xl py-2.5",
                "bg-[#5865F2] font-semibold text-sm text-white transition-all duration-200",
                "hover:bg-[#4752C4] active:scale-[0.98]",
              )}
            >
              {/* Discord icon */}
              <svg
                className="size-4 shrink-0"
                viewBox="0 0 127.14 96.36"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M107.7 8.07A105.15 105.15 0 0 0 81.47 0a72.06 72.06 0 0 0-3.36 6.83 97.68 97.68 0 0 0-29.11 0A72.37 72.37 0 0 0 45.64 0a105.89 105.89 0 0 0-26.25 8.09C2.79 32.65-1.71 56.6.54 80.21a105.73 105.73 0 0 0 32.17 16.15 77.7 77.7 0 0 0 6.89-11.11 68.42 68.42 0 0 1-10.85-5.18c.91-.66 1.8-1.34 2.66-2a75.57 75.57 0 0 0 64.32 0c.87.71 1.76 1.39 2.66 2a68.68 68.68 0 0 1-10.87 5.19 77 77 0 0 0 6.89 11.1 105.25 105.25 0 0 0 32.19-16.14c2.64-27.38-4.51-51.11-18.9-72.15zM42.45 65.69C36.18 65.69 31 60 31 53s5-12.74 11.43-12.74S54 46 53.89 53s-5.05 12.69-11.44 12.69zm42.24 0C78.41 65.69 73.25 60 73.25 53s5-12.74 11.44-12.74S96.23 46 96.12 53s-5.04 12.69-11.43 12.69z" />
              </svg>
              Join our Discord
            </a>
            <button
              type="button"
              onClick={handleClose}
              className={cn(
                "flex w-full items-center justify-center rounded-xl py-2.5",
                "bg-white/8 font-medium text-sm text-white/60 transition-all duration-200",
                "hover:bg-white/15 hover:text-white active:scale-[0.98]",
              )}
            >
              Got it, let me explore
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
