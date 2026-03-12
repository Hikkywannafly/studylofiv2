"use client";

import type { LucideIcon } from "lucide-react";
import {
  Cloud,
  Contrast,
  Droplets,
  FlameKindling,
  Leaf,
  Moon,
  RotateCcw,
  Snowflake,
  Sun,
  Wind,
  Zap,
} from "lucide-react";
import type React from "react";
import { useState } from "react";
import { SliderInput } from "@/components/primitives";
import { Modal } from "@/components/studylofi/modal";
import { useUIStore } from "@/hooks/use-ui-store";
import { cn } from "@/lib/utils";
import { useSceneStore } from "../hooks/use-scene-store";
import type { EffectType } from "../types";

const EFFECTS: { id: EffectType; name: string; icon: LucideIcon }[] = [
  { id: "none", name: "None", icon: Moon },
  { id: "rain", name: "Rain", icon: Droplets },
  { id: "heavy-rain", name: "Heavy Rain", icon: Zap },
  { id: "snow", name: "Snow", icon: Snowflake },
  { id: "leaves", name: "Leaves", icon: Wind },
  { id: "cherry-blossom", name: "Cherry Blossom", icon: Leaf },
  { id: "fireflies", name: "Fireflies", icon: FlameKindling },
  { id: "cloud-shadows", name: "Cloud Shadows", icon: Cloud },
];

type Tab = "effects" | "scene";

const SCENE_DEFAULTS = {
  sceneBrightness: 65,
  sceneContrast: 100,
  sceneSaturation: 90,
  sceneBlur: 0,
  sceneVignette: 20,
};

export function EffectSelector() {
  const {
    currentEffectId,
    setEffect,
    sceneBrightness,
    sceneContrast,
    sceneSaturation,
    sceneBlur,
    sceneVignette,
    setSceneBrightness,
    setSceneContrast,
    setSceneSaturation,
    setSceneBlur,
    setSceneVignette,
  } = useSceneStore();
  const { isEffectSelectorOpen, toggleEffectSelector } = useUIStore();
  const [tab, setTab] = useState<Tab>("effects");

  function resetScene() {
    setSceneBrightness(SCENE_DEFAULTS.sceneBrightness);
    setSceneContrast(SCENE_DEFAULTS.sceneContrast);
    setSceneSaturation(SCENE_DEFAULTS.sceneSaturation);
    setSceneBlur(SCENE_DEFAULTS.sceneBlur);
    setSceneVignette(SCENE_DEFAULTS.sceneVignette);
  }

  return (
    <Modal
      isOpen={isEffectSelectorOpen}
      onClose={toggleEffectSelector}
      title="Background"
      maxWidth="4xl"
    >
      {/* Tabs */}
      <div className="mb-5 flex gap-5">
        {(["effects", "scene"] as Tab[]).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={cn(
              "font-semibold text-base capitalize transition-colors",
              tab === t
                ? "text-white underline decoration-2 underline-offset-4"
                : "text-white/40 hover:text-white/70",
            )}
          >
            {t === "effects" ? "Effects" : "Scene"}
          </button>
        ))}
      </div>

      {tab === "effects" ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {EFFECTS.map((effect) => {
            const Icon = effect.icon;
            const isActive = currentEffectId === effect.id;
            return (
              <button
                key={effect.id}
                type="button"
                onClick={() => {
                  setEffect(effect.id);
                  toggleEffectSelector();
                }}
                className={cn(
                  "group flex flex-col items-center justify-center gap-3 rounded-xl p-6 transition-all duration-200",
                  isActive
                    ? "bg-white/20"
                    : "bg-white/5 hover:bg-white/10 active:scale-95",
                )}
              >
                <div
                  className={cn(
                    "flex size-12 items-center justify-center rounded-full transition-all duration-200",
                    isActive
                      ? "bg-white/30 text-white"
                      : "bg-white/10 text-white/60 group-hover:bg-white/15 group-hover:text-white",
                  )}
                >
                  <Icon className="size-6" />
                </div>
                <span
                  className={cn(
                    "font-medium text-sm transition-colors",
                    isActive
                      ? "text-white"
                      : "text-white/60 group-hover:text-white",
                  )}
                >
                  {effect.name}
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <div className="divide-y divide-white/8 rounded-xl bg-white/5">
            <SceneSliderRow
              icon={<Sun className="size-3.5" />}
              label="Brightness"
              value={sceneBrightness}
              min={0}
              max={150}
              unit="%"
              onChange={setSceneBrightness}
            />
            <SceneSliderRow
              icon={<Contrast className="size-3.5" />}
              label="Contrast"
              value={sceneContrast}
              min={50}
              max={150}
              unit="%"
              onChange={setSceneContrast}
            />
            <SceneSliderRow
              icon={<Droplets className="size-3.5" />}
              label="Saturation"
              value={sceneSaturation}
              min={0}
              max={200}
              unit="%"
              onChange={setSceneSaturation}
            />
            <SceneSliderRow
              icon={<Wind className="size-3.5" />}
              label="Blur"
              value={sceneBlur}
              min={0}
              max={8}
              step={0.5}
              unit="px"
              onChange={setSceneBlur}
            />
            <SceneSliderRow
              icon={<Moon className="size-3.5" />}
              label="Vignette"
              value={sceneVignette}
              min={0}
              max={80}
              unit="%"
              onChange={setSceneVignette}
            />
          </div>

          <button
            type="button"
            onClick={resetScene}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-white/5 py-2.5 text-sm text-white/40 transition-colors hover:bg-white/10 hover:text-white/70"
          >
            <RotateCcw className="size-3.5" />
            Reset to defaults
          </button>
        </div>
      )}
    </Modal>
  );
}

// ─── Scene slider row ─────────────────────────────────────────────────────────

interface SceneSliderRowProps {
  icon: React.ReactNode;
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit: string;
  onChange: (v: number) => void;
}

function SceneSliderRow({
  icon,
  label,
  value,
  min,
  max,
  step = 1,
  unit,
  onChange,
}: SceneSliderRowProps) {
  return (
    <div className="flex flex-col gap-2 px-4 py-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-white/50">
          {icon}
          <span className="font-semibold text-sm text-white/60">{label}</span>
        </div>
        <span className="font-semibold text-white/40 text-xs tabular-nums">
          {value}
          {unit}
        </span>
      </div>
      <SliderInput
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={onChange}
        ariaLabel={label}
      />
    </div>
  );
}
