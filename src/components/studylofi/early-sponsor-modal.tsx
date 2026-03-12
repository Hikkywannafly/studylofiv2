"use client";

import { Check, X, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

interface EarlySponsorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const FREE_FEATURES = [
  "Pomodoro timer (all modes)",
  "Ambient soundscape mixer",
  "Music player (YouTube / Spotify)",
  "Background scenes & effects",
  "Basic task list",
  "Daily stats & streaks",
];

const PREMIUM_FEATURES = [
  { text: "Unlimited music history", badge: "Pro" },
  { text: "Custom soundscape presets (unlimited)", badge: "Pro" },
  { text: "Co-working study rooms", badge: "Pro" },
  { text: "Advanced analytics & reports", badge: "Pro" },
  { text: "Priority community support", badge: "Pro" },
  { text: "Early access to new features", badge: "Sponsor" },
];

export function EarlySponsorModal({ isOpen, onClose }: EarlySponsorModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center"
      style={{
        backgroundColor: "rgba(0,0,0,0.6)",
        backdropFilter: "blur(8px)",
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Early Sponsor information"
    >
      <div
        className={cn(
          "relative mx-4 w-full max-w-2xl overflow-hidden rounded-2xl",
          "border border-white/10 bg-black/90 shadow-2xl backdrop-blur-xl",
          "animate-slide-up",
        )}
      >
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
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
                "bg-amber-500/20 font-bold text-amber-300 text-xs uppercase tracking-widest",
              )}
            >
              <Zap className="size-3 fill-amber-400 text-amber-400" />
              Early Sponsor
            </span>
          </div>

          {/* Title */}
          <h2 className="mb-1 font-bold text-2xl text-white">
            StudyLofi will always have a free tier 💛
          </h2>
          <p className="mb-5 text-white/60 leading-relaxed">
            Core features stay free forever. Some advanced features will move to
            a paid plan to keep the app alive and growing. Lock in the best
            price by supporting us during Beta.
          </p>

          {/* Feature Comparison */}
          <div className="mb-5 grid grid-cols-2 gap-3">
            {/* Free column */}
            <div className="rounded-xl bg-white/5 p-3">
              <p className="mb-3 font-semibold text-white/80">Always Free</p>
              <ul className="space-y-2">
                {FREE_FEATURES.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <Check className="mt-0.5 size-3.5 shrink-0 text-emerald-400" />
                    <span className="text-sm text-white/60 leading-relaxed">
                      {f}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Pro column */}
            <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-3">
              <p className="mb-3 font-semibold text-amber-300">
                Coming Soon (Paid)
              </p>
              <ul className="space-y-2">
                {PREMIUM_FEATURES.map((f) => (
                  <li key={f.text} className="flex items-start gap-2">
                    <Zap className="mt-0.5 size-3.5 shrink-0 fill-amber-400 text-amber-400" />
                    <span className="text-sm text-white/60 leading-relaxed">
                      {f.text}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Early Sponsor deal callout */}
          <div
            className={cn(
              "mb-5 rounded-xl border border-amber-500/30 p-4",
              "bg-gradient-to-br from-amber-500/10 to-orange-500/5",
            )}
          >
            <p className="text-white/60 text-xs leading-relaxed">
              Join our Discord and support us during Beta to lock in a{" "}
              <span className="font-semibold text-amber-300">
                lifetime discount
              </span>{" "}
              before public pricing is announced. No commitment required.
            </p>
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-2">
            <a
              href="https://discord.gg/Vfb8XxcGFe"
              target="_blank"
              rel="noopener noreferrer"
              onClick={onClose}
              className={cn(
                "flex w-full items-center justify-center gap-2 rounded-xl py-2.5",
                "bg-gradient-to-r from-amber-500 to-orange-500",
                "font-semibold text-sm text-white shadow-amber-500/20 shadow-lg",
                "transition-all duration-200 hover:from-amber-400 hover:to-orange-400 active:scale-[0.98]",
              )}
            >
              <Zap className="size-4 fill-white" />
              Become an Early Sponsor
            </a>
            <button
              type="button"
              onClick={onClose}
              className={cn(
                "flex w-full items-center justify-center rounded-xl py-2.5",
                "bg-white/8 font-medium text-sm text-white/50 transition-all duration-200",
                "hover:bg-white/15 hover:text-white active:scale-[0.98]",
              )}
            >
              Maybe later
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
