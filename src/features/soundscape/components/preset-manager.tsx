"use client";

import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { SoundPreset } from "../types";

interface PresetManagerProps {
  presets: SoundPreset[];
  showInput: boolean;
  inputValue: string;
  onInputChange: (value: string) => void;
  onSave: () => void;
  onCancel: () => void;
  onLoad: (presetId: string) => void;
  onDelete: (presetId: string) => void;
}

export function PresetManager({
  presets,
  showInput,
  inputValue,
  onInputChange,
  onSave,
  onCancel,
  onLoad,
  onDelete,
}: PresetManagerProps) {
  return (
    <>
      {/* Save Preset Input */}
      {showInput && (
        <div className="flex gap-2">
          <Input
            value={inputValue}
            onChange={(e) => onInputChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") onSave();
              if (e.key === "Escape") onCancel();
            }}
            placeholder="Preset name..."
            autoFocus
            className="flex-1 border-0 bg-white/5 text-white placeholder:text-white/40"
          />
          <Button onClick={onSave} className="bg-white/20 hover:bg-white/30">
            Save
          </Button>
          <Button
            onClick={onCancel}
            variant="ghost"
            className="bg-white/10 hover:bg-white/20"
          >
            <X size={16} />
          </Button>
        </div>
      )}

      {/* Saved Presets */}
      {presets.length > 0 && (
        <div className="space-y-2">
          <h4 className="font-bold text-white/50 text-xs uppercase tracking-wider">
            My Presets
          </h4>
          <div className="space-y-1">
            {presets.map((preset) => (
              <div
                key={preset.id}
                className="group flex items-center gap-2 rounded-lg bg-white/5 p-2 transition-colors hover:bg-white/10"
              >
                <button
                  type="button"
                  onClick={() => onLoad(preset.id)}
                  className="flex flex-1 items-center gap-2 text-left"
                >
                  <span className="font-medium text-sm">{preset.name}</span>
                  <span className="text-white/40 text-xs">
                    ({preset.soundscapes.length} sounds)
                  </span>
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(preset.id);
                  }}
                  className="p-1 text-white/40 opacity-0 transition-all hover:text-red-400 group-hover:opacity-100"
                >
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
