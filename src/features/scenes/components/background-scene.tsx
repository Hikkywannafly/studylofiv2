"use client";

import type * as React from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTimerStore } from "@/features/timer/hooks/use-timer-store";
import { useUIStore } from "@/hooks/use-ui-store";
import { cn } from "@/lib/utils";
import { ANIMATION } from "../constants";
import { SCENES } from "../data/scenes";
import { useAmbientSoundStore } from "../hooks/use-ambient-sound-store";
import { useSceneStore } from "../hooks/use-scene-store";
import { useVideoFit } from "../hooks/use-video-fit";
import { ChangePlaceHotspot } from "./change-place-hotspot";
import { EffectsLayer } from "./effects-layer";
import { HotspotGroup } from "./hotspot-group";
import { SoundHotspot } from "./sound-hotspot";

interface BackgroundSceneProps extends React.ComponentPropsWithoutRef<"div"> {}

function SceneLayer({
  sceneId,
  zIndex,
  onLoaded,
  isFadingOut,
  dayVideoUrlOverride,
  nightVideoUrlOverride,
}: {
  sceneId: string;
  zIndex: number;
  onLoaded: () => void;
  isFadingOut?: boolean;
  dayVideoUrlOverride?: string;
  nightVideoUrlOverride?: string;
}) {
  const [isLoaded, setIsLoaded] = useState(false);
  const { isDayMode } = useSceneStore();
  const scene = SCENES.find((s) => s.id === sceneId);
  const [_loadedCount, setLoadedCount] = useState(0);

  // Fallback: force loaded state after timeout if videos don't load
  useEffect(() => {
    if (!scene) return;

    const timeout = setTimeout(() => {
      if (!isLoaded) {
        setIsLoaded(true);
        onLoaded();
      }
    }, 2000);
    return () => clearTimeout(timeout);
  }, [isLoaded, onLoaded, scene]);

  // Mark as loaded when at least one video is ready
  useEffect(() => {
    if (_loadedCount >= 1 && !isLoaded) {
      setIsLoaded(true);
      onLoaded();
    }
  }, [_loadedCount, isLoaded, onLoaded]);

  if (!scene) return null;

  const handleLoad = () => {
    setLoadedCount((prev) => prev + 1);
  };

  // Ensure videos play when loaded (in case autoplay is blocked)
  const handleCanPlay = (videoElement: HTMLVideoElement | null) => {
    if (videoElement?.paused) {
      videoElement.play().catch(() => {
        // Autoplay was blocked, but that's okay
      });
    }
  };

  return (
    <div
      className={cn(
        "absolute inset-0 transition-opacity duration-1500 ease-in-out",
        isLoaded && !isFadingOut ? "opacity-100" : "opacity-0",
      )}
      style={{
        zIndex,
        willChange: "opacity",
      }}
    >
      {/* Day Video */}
      <video
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        onLoadedData={handleLoad}
        onCanPlay={(e) => handleCanPlay(e.currentTarget)}
        className={cn(
          "absolute inset-0 h-full w-full object-cover transition-opacity duration-1500 ease-in-out",
          isDayMode ? "opacity-100" : "opacity-0",
        )}
        style={{
          willChange: "opacity",
        }}
        src={dayVideoUrlOverride ?? scene.variants.day.videoUrl}
      />
      {/* Night Video */}
      <video
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        onLoadedData={handleLoad}
        onCanPlay={(e) => handleCanPlay(e.currentTarget)}
        className={cn(
          "absolute inset-0 h-full w-full object-cover transition-opacity duration-1500 ease-in-out",
          !isDayMode ? "opacity-100" : "opacity-0",
        )}
        style={{
          willChange: "opacity",
        }}
        src={nightVideoUrlOverride ?? scene.variants.night.videoUrl}
      />
      {/* Enhanced overlay for depth and readability */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/30" />
      {/* Subtle vignette effect */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at center, transparent 0%, transparent 60%, rgba(0,0,0,0.2) 100%)",
        }}
      />
    </div>
  );
}

function WeatherOverlay({
  videoUrl,
  isActive,
}: {
  videoUrl: string;
  isActive: boolean;
}) {
  const [isVisible, setIsVisible] = useState(false);
  const [shouldRender, setShouldRender] = useState(false);

  // Handle fade-in on mount or when activated
  useEffect(() => {
    if (isActive) {
      setShouldRender(true);
      const timer = setTimeout(
        () => setIsVisible(true),
        ANIMATION.WEATHER_FADE_DELAY,
      );
      return () => clearTimeout(timer);
    }
    // Handle fade-out when deactivated
    if (!isActive && isVisible) {
      setIsVisible(false);
      // Delay unmount until fade-out completes
      const timer = setTimeout(() => {
        setShouldRender(false);
      }, ANIMATION.SCENE_TRANSITION_DURATION);
      return () => clearTimeout(timer);
    }
  }, [isActive, isVisible]);

  if (!shouldRender) return null;

  const handleCanPlay = (videoElement: HTMLVideoElement | null) => {
    if (videoElement?.paused) {
      videoElement.play().catch(() => {
        // Autoplay was blocked, but that's okay
      });
    }
  };

  return (
    <video
      autoPlay
      loop
      muted
      playsInline
      preload="auto"
      onCanPlay={(e) => handleCanPlay(e.currentTarget)}
      className={cn(
        "absolute inset-0 h-full w-full object-cover",
        "transition-opacity duration-1500 ease-in-out",
        isVisible ? "opacity-100" : "opacity-0",
      )}
      style={{
        willChange: "opacity",
      }}
      src={videoUrl}
    />
  );
}

export function BackgroundScene({ className, ...props }: BackgroundSceneProps) {
  const {
    currentSceneId,
    setIsLoading,
    isDayMode,
    currentEffectId,
    sceneBrightness,
    sceneContrast,
    sceneSaturation,
    sceneBlur,
    sceneVignette,
  } = useSceneStore();

  const { isFocusMode } = useUIStore();
  const { timerState, mode } = useTimerStore();
  const isFocusActive =
    isFocusMode && timerState === "running" && mode !== "clock";
  const {
    toggleSound,
    setVolume,
    isSoundActive,
    getSoundVolume,
    stopAllSounds,
    activeSounds, // Subscribe to activeSounds to track changes
  } = useAmbientSoundStore();
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRect = useVideoFit(containerRef);

  const [scenes, setScenes] = useState<
    {
      id: string;
      timestamp: number;
      placeIndex: number;
    }[]
  >([{ id: currentSceneId, timestamp: Date.now(), placeIndex: 0 }]);

  // Active place index — derived from top of stack for display only
  const activePlaceIndex = scenes[scenes.length - 1]?.placeIndex ?? 0;

  const handleSceneLoaded = useCallback(
    (loadedSceneId: string) => {
      setIsLoading(false);
      // Remove old scenes after transition completes
      setTimeout(() => {
        setScenes((prev) => {
          const index = prev.findIndex((s) => s.id === loadedSceneId);
          if (index !== -1) {
            return prev.slice(index);
          }
          return prev;
        });
      }, 1000);
    },
    [setIsLoading],
  );

  // When currentSceneId changes, push new entry with placeIndex 0
  useEffect(() => {
    setScenes((prev) => {
      const last = prev[prev.length - 1];
      if (last && last.id === currentSceneId && last.placeIndex === 0) {
        return prev;
      }
      return [
        ...prev,
        { id: currentSceneId, timestamp: Date.now(), placeIndex: 0 },
      ];
    });
    stopAllSounds();
  }, [currentSceneId, stopAllSounds]);

  // Place change → push new stack entry to trigger crossfade (same as scene change)
  const handlePlaceChange = useCallback(
    (index: number) => {
      stopAllSounds();
      setScenes((prev) => [
        ...prev,
        { id: currentSceneId, timestamp: Date.now(), placeIndex: index },
      ]);
    },
    [currentSceneId, stopAllSounds],
  );

  // Stop all sounds when day/night mode changes
  // biome-ignore lint/correctness/useExhaustiveDependencies: stopAllSounds is stable
  useEffect(() => {
    stopAllSounds();
  }, [isDayMode, stopAllSounds]);

  const activeScenes =
    scenes.length > 0
      ? scenes
      : [{ id: currentSceneId, timestamp: Date.now(), placeIndex: 0 }];

  // Get current scene and hotspots (memoized to prevent unnecessary re-renders)
  const currentScene = useMemo(
    () => SCENES.find((s) => s.id === currentSceneId),
    [currentSceneId],
  );

  const currentVariant = useMemo(
    () =>
      isDayMode ? currentScene?.variants.day : currentScene?.variants.night,
    [currentScene, isDayMode],
  );

  // Active place data (for scenes with changePlaceHotspot)
  const activePlaceData = useMemo(() => {
    const cph = currentScene?.changePlaceHotspot;
    if (!cph || cph.places.length === 0) return null;
    return cph.places[activePlaceIndex] ?? cph.places[0];
  }, [currentScene, activePlaceIndex]);

  // Use per-place hotspots if defined, else fall back to variant hotspots
  const hotspots = useMemo(
    () => activePlaceData?.hotspots ?? currentVariant?.hotspots ?? [],
    [activePlaceData, currentVariant],
  );

  // Helper: get place video URLs for a given scene stack entry
  const getPlaceOverride = useCallback(
    (sceneId: string, placeIndex: number) => {
      if (sceneId !== currentSceneId) return null;
      const cph = currentScene?.changePlaceHotspot;
      if (!cph || cph.places.length === 0) return null;
      return cph.places[placeIndex] ?? cph.places[0];
    },
    [currentScene, currentSceneId],
  );

  return (
    <div
      ref={containerRef}
      className={cn("absolute inset-0 z-0 overflow-hidden bg-black", className)}
      {...props}
    >
      {/* Filterable wrapper: videos + weather overlays only (not canvas/hotspots) */}
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden"
        style={{
          filter: [
            `brightness(${sceneBrightness / 100})`,
            `contrast(${sceneContrast / 100})`,
            `saturate(${sceneSaturation / 100})`,
            sceneBlur > 0 ? `blur(${sceneBlur}px)` : "",
          ]
            .filter(Boolean)
            .join(" "),
        }}
      >
        {/* Video layers */}
        <div className="absolute inset-0">
          {activeScenes.map((scene, index) => {
            const place = getPlaceOverride(scene.id, scene.placeIndex);
            return (
              <SceneLayer
                key={`${scene.id}-${scene.timestamp}`}
                sceneId={scene.id}
                zIndex={index}
                onLoaded={() => handleSceneLoaded(scene.id)}
                dayVideoUrlOverride={place?.dayVideoUrl}
                nightVideoUrlOverride={place?.nightVideoUrl}
              />
            );
          })}
        </div>

        {/* Weather/Visual Effect Overlay Layer */}
        {hotspots
          .filter((h) => h.visualEffect?.videoUrl)
          .map((hotspot) => (
            <div key={hotspot.id} className="absolute inset-0 z-[5]">
              {hotspot.visualEffect?.videoUrl && (
                <WeatherOverlay
                  videoUrl={hotspot.visualEffect.videoUrl}
                  isActive={activeSounds.has(hotspot.id)}
                />
              )}
            </div>
          ))}
      </div>

      {/* Vignette overlay — not filtered, above video */}
      {sceneVignette > 0 && (
        <div
          className="pointer-events-none absolute inset-0 z-[6] transition-opacity duration-300"
          style={{
            background: `radial-gradient(ellipse at center, transparent 25%, rgba(0,0,0,${(sceneVignette / 100) * 0.9}) 100%)`,
          }}
        />
      )}

      {/* Canvas Particle Effects — always above weather video overlays */}
      <EffectsLayer type={currentEffectId} />

      {/* Sound Hotspots — fade out and disable interaction when focus mode is active */}
      {/* biome-ignore lint/a11y/noAriaHiddenOnFocusable: inert handles accessibility when focus mode hides hotspots */}
      <div
        className="pointer-events-none absolute z-20 transition-opacity duration-700 ease-in-out"
        style={{
          left: videoRect.offsetX,
          top: videoRect.offsetY,
          width: videoRect.width,
          height: videoRect.height,
          opacity: isFocusActive ? 0 : 1,
        }}
        inert={isFocusActive || undefined}
      >
        {currentVariant?.groupPosition && hotspots.length > 0 ? (
          <HotspotGroup
            hotspots={hotspots}
            groupPosition={currentVariant.groupPosition}
            isSoundActive={isSoundActive}
            getSoundVolume={getSoundVolume}
            onToggle={toggleSound}
            onVolumeChange={setVolume}
          />
        ) : (
          hotspots.map((hotspot) => (
            <SoundHotspot
              key={hotspot.id}
              hotspot={hotspot}
              isActive={isSoundActive(hotspot.id)}
              volume={getSoundVolume(hotspot.id)}
              onToggle={() =>
                toggleSound(hotspot.id, hotspot.soundId, hotspot.defaultVolume)
              }
              onVolumeChange={(vol) => setVolume(hotspot.id, vol)}
            />
          ))
        )}

        {/* Change Place hotspot — only for scenes that support it */}
        {currentScene?.changePlaceHotspot && (
          <ChangePlaceHotspot
            hotspot={currentScene.changePlaceHotspot}
            activePlaceIndex={activePlaceIndex}
            onChangPlace={handlePlaceChange}
          />
        )}
      </div>
    </div>
  );
}
