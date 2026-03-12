"use client";

import { Minus, Plus } from "lucide-react";
import { useState } from "react";
import { SliderInput } from "@/components/primitives";
import { Modal } from "@/components/studylofi/modal";
import { Switch } from "@/components/ui/switch";
import { useUIStore } from "@/hooks/use-ui-store";
import { cn } from "@/lib/utils";
import type { NotificationSoundId } from "../constants";
import { NOTIFICATION_SOUNDS, TIMER_DURATIONS } from "../constants";
import { useTimerAudio } from "../hooks/use-timer-audio";
import { useTimerStore } from "../hooks/use-timer-store";
import type { TimerBackground, TimerScale } from "../types";

// ─── Shared primitives ──────────────────────────────────────────────────────

function SectionCard({ children }: { children: React.ReactNode }) {
  return (
    <div className="divide-y divide-white/10 rounded-xl bg-white/5">
      {children}
    </div>
  );
}

function CardRow({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between px-4 py-3">
      {children}
    </div>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="font-bold text-white/50 text-xs uppercase tracking-wider">
      {children}
    </h3>
  );
}

function DurationStepper({
  label,
  sublabel,
  value,
  min,
  max,
  unit = "min",
  formatValue,
  onChange,
}: {
  label: string;
  sublabel?: string;
  value: number;
  min: number;
  max: number;
  unit?: string;
  formatValue?: (v: number) => string;
  onChange: (v: number) => void;
}) {
  return (
    <CardRow>
      <div>
        <p className="text-sm text-white">{label}</p>
        {sublabel && <p className="text-white/40 text-xs">{sublabel}</p>}
      </div>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onChange(Math.max(min, value - 1))}
          disabled={value <= min}
          className="flex size-7 items-center justify-center rounded-md bg-white/10 text-white transition-all duration-200 hover:bg-white/20 active:scale-95 disabled:cursor-not-allowed disabled:opacity-30"
        >
          <Minus size={12} />
        </button>
        <span className="w-20 text-center font-mono text-sm text-white tabular-nums">
          {formatValue ? formatValue(value) : `${value} ${unit}`}
        </span>
        <button
          type="button"
          onClick={() => onChange(Math.min(max, value + 1))}
          disabled={value >= max}
          className="flex size-7 items-center justify-center rounded-md bg-white/10 text-white transition-all duration-200 hover:bg-white/20 active:scale-95 disabled:cursor-not-allowed disabled:opacity-30"
        >
          <Plus size={12} />
        </button>
      </div>
    </CardRow>
  );
}

// ─── Sound chips ─────────────────────────────────────────────────────────────

function SoundChips({
  selected,
  volume,
  onSelect,
}: {
  selected: NotificationSoundId;
  volume: number;
  onSelect: (id: NotificationSoundId) => void;
}) {
  const { playNotification } = useTimerAudio();
  const [playing, setPlaying] = useState<string | null>(null);

  const handleChip = (id: NotificationSoundId) => {
    onSelect(id);
    if (id === "none") return;
    setPlaying(id);
    playNotification(id, volume);
    setTimeout(() => setPlaying(null), 2500);
  };

  return (
    <div className="grid grid-cols-6 gap-1.5 px-4 py-3">
      {NOTIFICATION_SOUNDS.map((s) => {
        const isActive = selected === s.id;
        const isCurrentlyPlaying = playing === s.id;
        return (
          <button
            key={s.id}
            type="button"
            onClick={() => handleChip(s.id as NotificationSoundId)}
            aria-label={
              s.id === "none" ? "No sound" : `${s.name} — click to preview`
            }
            className={cn(
              "flex flex-col items-center gap-1 rounded-xl py-2.5 font-medium text-xs transition-all duration-200 active:scale-95",
              isActive
                ? "bg-white/20 text-white"
                : "bg-white/5 text-white/50 hover:bg-white/10 hover:text-white/80",
              isCurrentlyPlaying && "animate-pulse",
            )}
          >
            <span>{s.name}</span>
          </button>
        );
      })}
    </div>
  );
}

// ─── Chip selector (reusable for Background, Scale, etc.) ────────────────────

function ChipSelector<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string; sublabel?: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className={cn("grid gap-2", `grid-cols-${options.length}`)}>
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => onChange(opt.value)}
          className={cn(
            "flex flex-col items-center gap-0.5 rounded-xl px-3 py-2.5 transition-all duration-200 active:scale-95",
            value === opt.value
              ? "bg-white/20 text-white"
              : "bg-white/5 text-white/50 hover:bg-white/10 hover:text-white/80",
          )}
        >
          <span className="font-medium text-sm">{opt.label}</span>
          {opt.sublabel && (
            <span className="text-[10px] opacity-60">{opt.sublabel}</span>
          )}
        </button>
      ))}
    </div>
  );
}

// ─── Tab definitions ─────────────────────────────────────────────────────────

const TABS = [
  { id: "timer", label: "Timer" },
  { id: "workflow", label: "Workflow" },
  { id: "sound", label: "Sound" },
  { id: "display", label: "Display" },
] as const;

type TabId = (typeof TABS)[number]["id"];

// ─── Main component ──────────────────────────────────────────────────────────

export function TimerSettings() {
  const { settings, updateSettings } = useTimerStore();
  const { isTimerSettingsOpen, toggleTimerSettings } = useUIStore();
  const [activeTab, setActiveTab] = useState<TabId>("timer");

  const autoStartEnabled =
    settings.autoStartBreaks || settings.autoStartPomodoros;

  return (
    <Modal
      isOpen={isTimerSettingsOpen}
      onClose={toggleTimerSettings}
      title="Timer Settings"
      description="Customize your Pomodoro timer"
    >
      {/* Tab nav — matches Music Player style */}
      <div className="mb-5 flex gap-5">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "font-semibold text-base transition-colors",
              activeTab === tab.id
                ? "text-white underline decoration-2 underline-offset-4"
                : "text-white/40 hover:text-white/70",
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── Timer tab ──────────────────────────────────────────────────── */}
      {activeTab === "timer" && (
        <div className="space-y-5">
          <div className="space-y-2">
            <SectionLabel>Session durations</SectionLabel>
            <SectionCard>
              <DurationStepper
                label="Focus"
                sublabel="Main work session"
                value={settings.focusDuration}
                min={TIMER_DURATIONS.FOCUS_MIN}
                max={TIMER_DURATIONS.FOCUS_MAX}
                onChange={(v) => updateSettings({ focusDuration: v })}
              />
              <DurationStepper
                label="Short Break"
                sublabel="Quick rest between sessions"
                value={settings.shortBreakDuration}
                min={TIMER_DURATIONS.SHORT_BREAK_MIN}
                max={TIMER_DURATIONS.SHORT_BREAK_MAX}
                onChange={(v) => updateSettings({ shortBreakDuration: v })}
              />
              <DurationStepper
                label="Long Break"
                sublabel="Extended rest after a cycle"
                value={settings.longBreakDuration}
                min={TIMER_DURATIONS.LONG_BREAK_MIN}
                max={TIMER_DURATIONS.LONG_BREAK_MAX}
                onChange={(v) => updateSettings({ longBreakDuration: v })}
              />
            </SectionCard>
          </div>

          <div className="space-y-2">
            <SectionLabel>Cycle</SectionLabel>
            <SectionCard>
              <DurationStepper
                label="Long break after"
                sublabel="Focus sessions per cycle"
                value={settings.longBreakInterval}
                min={0}
                max={8}
                formatValue={(v) => (v === 0 ? "Off" : `${v} sessions`)}
                onChange={(v) => updateSettings({ longBreakInterval: v })}
              />
            </SectionCard>
            <p className="px-1 text-white/30 text-xs">
              {settings.longBreakInterval === 0
                ? "Long break disabled — only short breaks between focus sessions."
                : `Every ${settings.longBreakInterval} focus sessions, you get a ${settings.longBreakDuration}-min long break instead of a short one.`}
            </p>
          </div>
        </div>
      )}

      {/* ── Workflow tab ───────────────────────────────────────────────── */}
      {activeTab === "workflow" && (
        <div className="space-y-5">
          <div className="space-y-2">
            <SectionLabel>Auto-start</SectionLabel>
            <SectionCard>
              <CardRow>
                <div>
                  <p className="text-sm text-white">Auto-start breaks</p>
                  <p className="text-white/40 text-xs">
                    Start break automatically after focus
                  </p>
                </div>
                <Switch
                  checked={settings.autoStartBreaks}
                  onCheckedChange={(checked) =>
                    updateSettings({ autoStartBreaks: checked })
                  }
                />
              </CardRow>
              <CardRow>
                <div>
                  <p className="text-sm text-white">Auto-start pomodoros</p>
                  <p className="text-white/40 text-xs">
                    Start focus automatically after break
                  </p>
                </div>
                <Switch
                  checked={settings.autoStartPomodoros}
                  onCheckedChange={(checked) =>
                    updateSettings({ autoStartPomodoros: checked })
                  }
                />
              </CardRow>
              <div
                className={cn(
                  "transition-opacity duration-200",
                  !autoStartEnabled
                    ? "pointer-events-none opacity-40"
                    : "opacity-100",
                )}
              >
                <DurationStepper
                  label="Start delay"
                  sublabel="Countdown before auto-starting"
                  value={settings.autoStartDelay ?? 3}
                  min={0}
                  max={10}
                  unit="sec"
                  onChange={(v) => updateSettings({ autoStartDelay: v })}
                />
              </div>
            </SectionCard>
            {autoStartEnabled && (
              <p className="px-1 text-white/30 text-xs">
                {settings.autoStartDelay === 0
                  ? "Next session starts immediately."
                  : `A ${settings.autoStartDelay}s countdown appears — you can cancel or skip it.`}
              </p>
            )}
          </div>
        </div>
      )}

      {/* ── Sound tab ──────────────────────────────────────────────────── */}
      {activeTab === "sound" && (
        <div className="space-y-5">
          <div className="space-y-2">
            <SectionLabel>Notification sound</SectionLabel>
            <SectionCard>
              <SoundChips
                selected={settings.notificationSound}
                volume={settings.volume}
                onSelect={(id) => updateSettings({ notificationSound: id })}
              />
              <div className="px-4 py-3">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm text-white">Volume</span>
                  <span className="text-sm text-white/60">
                    {settings.volume}%
                  </span>
                </div>
                <SliderInput
                  value={settings.volume}
                  min={0}
                  max={100}
                  step={1}
                  onChange={(v) => updateSettings({ volume: v })}
                  ariaLabel="Notification volume"
                />
              </div>
            </SectionCard>
            <p className="px-1 text-white/30 text-xs">
              Click a sound chip to preview it.
            </p>
          </div>
        </div>
      )}

      {/* ── Display tab ────────────────────────────────────────────────── */}
      {activeTab === "display" && (
        <div className="space-y-5">
          {/* Timer size */}
          <div className="space-y-2">
            <SectionLabel>Timer size</SectionLabel>
            <SectionCard>
              <div className="px-4 py-3">
                <ChipSelector<TimerScale>
                  value={settings.timerScale ?? "md"}
                  onChange={(v) => updateSettings({ timerScale: v })}
                  options={[
                    { value: "sm", label: "Small", sublabel: "Compact" },
                    { value: "md", label: "Medium", sublabel: "Default" },
                    { value: "lg", label: "Large", sublabel: "Bold" },
                    { value: "xl", label: "XL", sublabel: "Huge" },
                  ]}
                />
              </div>
            </SectionCard>
          </div>

          {/* Background */}
          <div className="space-y-2">
            <SectionLabel>Timer background</SectionLabel>
            <SectionCard>
              <div className="px-4 py-3">
                <p className="mb-3 text-white/40 text-xs">
                  Backdrop behind the timer on bright scenes
                </p>
                <ChipSelector<TimerBackground>
                  value={settings.timerBackground ?? "none"}
                  onChange={(v) => updateSettings({ timerBackground: v })}
                  options={[
                    { value: "none", label: "None", sublabel: "Transparent" },
                    { value: "subtle", label: "Subtle", sublabel: "Soft blur" },
                    {
                      value: "strong",
                      label: "Strong",
                      sublabel: "Solid dark",
                    },
                  ]}
                />
              </div>
            </SectionCard>
          </div>
        </div>
      )}
    </Modal>
  );
}
