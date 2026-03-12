"use client";

import { SliderInput } from "@/components/primitives";
import { Modal } from "@/components/studylofi/modal";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { useTimerStore } from "../hooks/use-timer-store";
import type { ClockTimerMode } from "../types";

interface ClockSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ClockSettingsModal({
  isOpen,
  onClose,
}: ClockSettingsModalProps) {
  const { settings, updateSettings } = useTimerStore();
  const { clockSettings } = settings;

  const handleFormatToggle = (checked: boolean) => {
    updateSettings({
      clockSettings: {
        ...clockSettings,
        format: checked ? "24h" : "12h",
      },
    });
  };

  const handleShowClockTimeToggle = (checked: boolean) => {
    updateSettings({
      clockSettings: {
        ...clockSettings,
        showClockTime: checked,
      },
    });
  };

  const handleShowSecondsToggle = (checked: boolean) => {
    updateSettings({
      clockSettings: {
        ...clockSettings,
        showSeconds: checked,
      },
    });
  };

  const handleShowDateToggle = (checked: boolean) => {
    updateSettings({
      clockSettings: {
        ...clockSettings,
        showDate: checked,
      },
    });
  };

  const handleTimerModeChange = (mode: ClockTimerMode) => {
    updateSettings({
      clockSettings: {
        ...clockSettings,
        timerMode: mode,
      },
    });
  };

  const handleCountdownDurationChange = (minutes: number) => {
    updateSettings({
      clockSettings: {
        ...clockSettings,
        countdownDuration: minutes * 60,
      },
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Clock Display Settings"
      description="Customize how the clock is displayed"
    >
      <div className="space-y-6">
        {/* Display Options Section */}
        <div className="space-y-4">
          <h3 className="font-bold text-white/50 text-xs uppercase tracking-wider">
            Display Options
          </h3>

          {/* Show Clock Time — master toggle */}
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="show-clock-toggle">Show Current Time</Label>
              <p className="text-white/60 text-xs">
                Hide to use only the stopwatch or countdown
              </p>
            </div>
            <Switch
              id="show-clock-toggle"
              checked={clockSettings.showClockTime ?? true}
              onCheckedChange={handleShowClockTimeToggle}
            />
          </div>

          {/* Sub-options — dimmed when clock time is hidden */}
          <div
            className={cn(
              "space-y-4 transition-opacity duration-200",
              !(clockSettings.showClockTime ?? true) &&
                "pointer-events-none opacity-30",
            )}
          >
            {/* 24-Hour Format Toggle */}
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="format-toggle">24-Hour Format</Label>
                <p className="text-white/60 text-xs">
                  {clockSettings.format === "24h"
                    ? "Display time in 24-hour format (e.g., 15:30)"
                    : "Display time in 12-hour format (e.g., 3:30 PM)"}
                </p>
              </div>
              <Switch
                id="format-toggle"
                checked={clockSettings.format === "24h"}
                onCheckedChange={handleFormatToggle}
              />
            </div>

            {/* Show Seconds Toggle */}
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="seconds-toggle">Show Seconds</Label>
                <p className="text-white/60 text-xs">
                  Display seconds in the clock
                </p>
              </div>
              <Switch
                id="seconds-toggle"
                checked={clockSettings.showSeconds}
                onCheckedChange={handleShowSecondsToggle}
              />
            </div>

            {/* Show Date Toggle */}
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="date-toggle">Show Date</Label>
                <p className="text-white/60 text-xs">
                  Display current date below the time
                </p>
              </div>
              <Switch
                id="date-toggle"
                checked={clockSettings.showDate}
                onCheckedChange={handleShowDateToggle}
              />
            </div>
          </div>
        </div>

        {/* Timer Mode Section */}
        <div className="space-y-4 border-white/10 border-t pt-6">
          <h3 className="font-bold text-white/50 text-xs uppercase tracking-wider">
            Timer Mode
          </h3>

          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-2">
              {(["none", "stopwatch", "countdown"] as ClockTimerMode[]).map(
                (mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => handleTimerModeChange(mode)}
                    className={cn(
                      "rounded-lg px-3 py-2 font-medium text-sm capitalize transition-colors",
                      mode === clockSettings.timerMode
                        ? "bg-white/20 text-white"
                        : "bg-white/5 text-white/60 hover:bg-white/10 hover:text-white",
                    )}
                  >
                    {mode}
                  </button>
                ),
              )}
            </div>
            <p className="text-white/50 text-xs">
              {clockSettings.timerMode === "stopwatch" && "Count up from 00:00"}
              {clockSettings.timerMode === "countdown" && "Count down to 00:00"}
              {clockSettings.timerMode === "none" && "No timer"}
            </p>
          </div>

          {/* Countdown Duration (only shown if countdown mode) */}
          {clockSettings.timerMode === "countdown" && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Countdown Duration</Label>
                <span className="text-sm text-white/60">
                  {Math.floor(clockSettings.countdownDuration / 60)} min
                </span>
              </div>
              <SliderInput
                value={Math.floor(clockSettings.countdownDuration / 60)}
                min={1}
                max={60}
                step={1}
                onChange={handleCountdownDurationChange}
                ariaLabel="Countdown duration"
              />
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
