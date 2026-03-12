"use client";

import { useMemo, useState } from "react";
import { GlassPanel } from "@/components/primitives";
import { Modal } from "@/components/studylofi/modal";
import { useUIStore } from "@/hooks/use-ui-store";
import { DEFAULT_SOUNDS, SOUND_CATEGORIES } from "../constants";
import { useAudioPlayback, useAudioStore } from "../hooks/use-audio-store";
import type { SoundTrack } from "../types";
import { ActiveSoundsBar } from "./active-sounds-bar";
import { CategorySection } from "./category-section";
import { EmptyState } from "./empty-state";
import { MasterControls } from "./master-controls";
import { PresetManager } from "./preset-manager";
import { SearchBar } from "./search-bar";
import { SoundCard } from "./sound-card";

export function SoundscapeMixer() {
  const {
    soundStates,
    soundPresets,
    globalVolume,
    isPaused,
    toggleSound,
    setSoundVolume,
    setGlobalVolume,
    setPaused,
    deactivateAllSounds,
    savePreset,
    loadPreset,
    deletePreset,
  } = useAudioStore();

  const { isSoundscapeMixerOpen, toggleSoundscapeMixer } = useUIStore();
  const { loadingSounds } = useAudioPlayback();

  // UI State
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedCategories, setExpandedCategories] = useState<string[]>(
    Object.values(SOUND_CATEGORIES),
  );
  const [presetName, setPresetName] = useState("");
  const [showPresetInput, setShowPresetInput] = useState(false);

  // Computed values
  const activeSounds = useMemo(
    () =>
      DEFAULT_SOUNDS.filter((sound) =>
        soundStates.find((s) => s.id === sound.id && s.isPlaying),
      ),
    [soundStates],
  );

  const groupedSounds = useMemo(() => {
    const groups: Record<string, SoundTrack[]> = {};
    DEFAULT_SOUNDS.forEach((sound) => {
      const category = sound.category;
      if (!groups[category]) groups[category] = [];
      groups[category].push(sound);
    });
    return groups;
  }, []);

  const filteredGroupedSounds = useMemo(() => {
    if (!searchQuery.trim()) return groupedSounds;

    const query = searchQuery.toLowerCase();
    const filtered: Record<string, SoundTrack[]> = {};

    Object.entries(groupedSounds).forEach(([category, sounds]) => {
      const matchingSounds = sounds.filter((sound) =>
        sound.name.toLowerCase().includes(query),
      );
      if (matchingSounds.length > 0) {
        filtered[category] = matchingSounds;
      }
    });

    return filtered;
  }, [groupedSounds, searchQuery]);

  // Event handlers
  const toggleCategory = (category: string) => {
    setExpandedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category],
    );
  };

  const handleSavePreset = () => {
    if (presetName.trim()) {
      savePreset(presetName.trim());
      setPresetName("");
      setShowPresetInput(false);
    }
  };

  const handleCancelPreset = () => {
    setShowPresetInput(false);
    setPresetName("");
  };

  const handleReset = () => {
    deactivateAllSounds();
    setPaused(false);
  };

  const renderSoundCard = (sound: SoundTrack) => {
    const soundState = soundStates.find((s) => s.id === sound.id);
    if (!soundState) return null;

    const isLoading = loadingSounds.has(sound.id);

    return (
      <SoundCard
        key={sound.id}
        sound={sound}
        soundState={soundState}
        isLoading={isLoading}
        onToggle={toggleSound}
        onVolumeChange={setSoundVolume}
      />
    );
  };

  return (
    <Modal
      isOpen={isSoundscapeMixerOpen}
      onClose={toggleSoundscapeMixer}
      title="Soundscape Mixer"
      maxWidth="4xl"
      description="Mix ambient sounds to create your perfect environment"
    >
      <div className="space-y-4 pb-4">
        {/* Search Box */}
        <SearchBar
          value={searchQuery}
          onChange={setSearchQuery}
          onClear={() => setSearchQuery("")}
        />

        {/* Master Controls */}
        {activeSounds.length > 0 && (
          <GlassPanel variant="muted" padding="sm" className="rounded-xl">
            <ActiveSoundsBar
              activeSounds={activeSounds}
              onToggle={toggleSound}
            />
            <MasterControls
              globalVolume={globalVolume}
              isPaused={isPaused}
              onVolumeChange={setGlobalVolume}
              onPauseToggle={() => setPaused(!isPaused)}
              onReset={handleReset}
              onSavePreset={() => setShowPresetInput(true)}
            />
          </GlassPanel>
        )}

        {/* Preset Manager */}
        <PresetManager
          presets={soundPresets}
          showInput={showPresetInput}
          inputValue={presetName}
          onInputChange={setPresetName}
          onSave={handleSavePreset}
          onCancel={handleCancelPreset}
          onLoad={loadPreset}
          onDelete={deletePreset}
        />

        {/* Category Sections */}
        <div>
          {Object.keys(filteredGroupedSounds).length === 0 ? (
            <EmptyState searchQuery={searchQuery} />
          ) : (
            Object.entries(filteredGroupedSounds).map(([category, sounds]) => {
              const isExpanded =
                expandedCategories.includes(category) && !searchQuery;

              return (
                <CategorySection
                  key={category}
                  category={category}
                  sounds={sounds}
                  isExpanded={isExpanded}
                  onToggle={() => toggleCategory(category)}
                  renderSoundCard={renderSoundCard}
                />
              );
            })
          )}
        </div>
      </div>
    </Modal>
  );
}
