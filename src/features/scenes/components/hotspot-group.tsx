"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { SliderInput } from "@/components/primitives";
import { cn } from "@/lib/utils";
import { HOTSPOT } from "../constants";
import type { SoundHotspot } from "../types";

/** Compute x/y pixel offsets for N items arranged radially */
function getRadialOffsets(count: number, radius: number) {
  return Array.from({ length: count }, (_, i) => {
    // Start from top (−90°), spread clockwise
    const angle = -90 + (i / count) * 360;
    const rad = (angle * Math.PI) / 180;
    return {
      x: Math.round(Math.cos(rad) * radius),
      y: Math.round(Math.sin(rad) * radius),
    };
  });
}

function getRadius(count: number): number {
  if (count <= 2) return 68;
  if (count <= 3) return 78;
  return 88;
}

// ─── Individual fanned hotspot button ────────────────────────────────────────

interface HotspotItemProps {
  hotspot: SoundHotspot;
  offsetX: number;
  offsetY: number;
  index: number;
  isActive: boolean;
  volume: number;
  onToggle: () => void;
  onVolumeChange: (v: number) => void;
}

function HotspotItem({
  hotspot,
  offsetX,
  offsetY,
  index,
  isActive,
  volume,
  onToggle,
  onVolumeChange,
}: HotspotItemProps) {
  const [showPopover, setShowPopover] = useState(false);
  const color = hotspot.color ?? "#60a5fa";

  return (
    <motion.div
      initial={{ x: 0, y: 0, scale: 0, opacity: 0 }}
      animate={{ x: offsetX, y: offsetY, scale: 1, opacity: 1 }}
      exit={{ x: 0, y: 0, scale: 0, opacity: 0 }}
      transition={{
        type: "spring",
        stiffness: 300,
        damping: 24,
        delay: index * 0.04,
      }}
      className="-translate-x-1/2 -translate-y-1/2 absolute top-0 left-0"
      onMouseEnter={() => setShowPopover(true)}
      onMouseLeave={() => setShowPopover(false)}
    >
      {/* Circle button */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onToggle();
        }}
        aria-label={`${isActive ? "Stop" : "Play"} ${hotspot.label}`}
        className="relative flex size-9 items-center justify-center rounded-full border-2 transition-all duration-200 hover:scale-110 active:scale-95"
        style={{
          borderColor: isActive ? color : "rgba(255,255,255,0.25)",
          backgroundColor: isActive ? `${color}22` : "rgba(255,255,255,0.08)",
          boxShadow: isActive
            ? `0 0 14px ${color}55`
            : "0 2px 8px rgba(0,0,0,0.3)",
        }}
      >
        {isActive && (
          <>
            <span
              className="absolute inset-0 animate-ping rounded-full border"
              style={{
                borderColor: color,
                opacity: 0.4,
                animationDuration: "2.2s",
              }}
            />
            <span
              className="size-2.5 rounded-full"
              style={{
                backgroundColor: color,
                boxShadow: `0 0 8px ${color}`,
              }}
            />
          </>
        )}
      </button>

      {/* Hover popover */}
      <AnimatePresence>
        {showPopover && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.92 }}
            transition={{ duration: 0.14 }}
            className="-translate-x-1/2 absolute bottom-full left-1/2 mb-2"
            style={{ zIndex: 10 }}
          >
            <div className="min-w-[140px] rounded-xl bg-black/90 p-3 shadow-xl">
              <p className="whitespace-nowrap text-center font-semibold text-sm text-white/90">
                {hotspot.label}
              </p>
              {isActive && (
                <div className="mt-2 space-y-1">
                  <SliderInput
                    value={volume}
                    min={0}
                    max={100}
                    step={1}
                    onChange={onVolumeChange}
                    onClick={(e) => e.stopPropagation()}
                    ariaLabel={`${hotspot.label} volume`}
                    color={color}
                  />
                  <div className="flex justify-end">
                    <span
                      className="font-semibold text-[11px] tabular-nums"
                      style={{ color }}
                    >
                      {volume}%
                    </span>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ─── Main group component ─────────────────────────────────────────────────────

interface HotspotGroupProps {
  hotspots: SoundHotspot[];
  groupPosition: { left: string; top: string };
  isSoundActive: (id: string) => boolean;
  getSoundVolume: (id: string) => number;
  onToggle: (
    hotspotId: string,
    soundId: string,
    defaultVolume?: number,
  ) => void;
  onVolumeChange: (hotspotId: string, volume: number) => void;
}

export function HotspotGroup({
  hotspots,
  groupPosition,
  isSoundActive,
  getSoundVolume,
  onToggle,
  onVolumeChange,
}: HotspotGroupProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const activeCount = hotspots.filter((h) => isSoundActive(h.id)).length;
  const offsets = getRadialOffsets(hotspots.length, getRadius(hotspots.length));

  // Close on outside click
  useEffect(() => {
    if (!isOpen) return;
    function onPointerDown(e: PointerEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [isOpen]);

  return (
    <div
      ref={containerRef}
      className="pointer-events-auto absolute"
      style={{
        left: groupPosition.left,
        top: groupPosition.top,
        transform: "translate(-50%, -50%)",
        zIndex: 99999,
      }}
    >
      {/* Fanned hotspot items */}
      <AnimatePresence>
        {isOpen &&
          hotspots.map((hotspot, index) => (
            <HotspotItem
              key={hotspot.id}
              hotspot={hotspot}
              offsetX={offsets[index].x}
              offsetY={offsets[index].y}
              index={index}
              isActive={isSoundActive(hotspot.id)}
              volume={getSoundVolume(hotspot.id)}
              onToggle={() =>
                onToggle(hotspot.id, hotspot.soundId, hotspot.defaultVolume)
              }
              onVolumeChange={(v) => onVolumeChange(hotspot.id, v)}
            />
          ))}
      </AnimatePresence>

      {/* Central trigger button — SVG ring matches change-place-hotspot */}
      <button
        type="button"
        onClick={() => setIsOpen((o) => !o)}
        className="relative z-10 flex items-center justify-center rounded-full transition-all duration-300 hover:scale-110 active:scale-95"
        style={{
          width: `${HOTSPOT.CIRCLE_SIZE - 2}px`,
          height: `${HOTSPOT.CIRCLE_SIZE - 2}px`,
          backgroundColor: "transparent",
          transform: isOpen ? "scale(1.1)" : undefined,
        }}
        aria-label={isOpen ? "Close sound controls" : "Open sound controls"}
      >
        {/* SVG ring — pixel-perfect with shared HOTSPOT constants */}
        <svg
          width={HOTSPOT.CIRCLE_SIZE - 2}
          height={HOTSPOT.CIRCLE_SIZE - 2}
          className="absolute inset-0"
        >
          <circle
            cx={(HOTSPOT.CIRCLE_SIZE - 2) / 2}
            cy={(HOTSPOT.CIRCLE_SIZE - 2) / 2}
            r={(HOTSPOT.CIRCLE_SIZE - 2) / 2 - HOTSPOT.BORDER_WIDTH / 2 - 1}
            fill={
              isOpen
                ? "rgba(255,255,255,0.2)"
                : activeCount > 0
                  ? "rgba(255,255,255,0.15)"
                  : "rgba(255,255,255,0.08)"
            }
            stroke={
              isOpen
                ? "rgba(255,255,255,0.6)"
                : activeCount > 0
                  ? "rgba(255,255,255,0.5)"
                  : HOTSPOT.BORDER_COLOR
            }
            strokeWidth={HOTSPOT.BORDER_WIDTH}
            style={{ transition: "fill 0.3s ease, stroke 0.3s ease" }}
          />
        </svg>

        {/* Pulse ring when sounds are active */}
        {activeCount > 0 && !isOpen && (
          <span
            className="absolute inset-0 animate-ping rounded-full"
            style={{
              animationDuration: "2.5s",
              border: `${HOTSPOT.BORDER_WIDTH}px solid rgba(255,255,255,0.3)`,
            }}
          />
        )}

        {/* Active count badge */}
        {activeCount > 0 && (
          <span className="-top-1.5 -right-1.5 absolute flex size-4 items-center justify-center rounded-full bg-white font-bold text-[9px] text-black/80 leading-none shadow-sm">
            {activeCount}
          </span>
        )}

        {/* Hamburger → × icon */}
        <div
          className={cn(
            "relative z-10 flex flex-col items-center justify-center gap-[3.5px] transition-all duration-300",
            isOpen && "rotate-45",
          )}
        >
          {isOpen ? (
            <span className="font-light text-lg text-white/90 leading-none">
              ×
            </span>
          ) : (
            <>
              <span className="h-px w-3.5 rounded-full bg-white/75" />
              <span className="h-px w-3.5 rounded-full bg-white/75" />
              <span className="h-px w-3.5 rounded-full bg-white/75" />
            </>
          )}
        </div>
      </button>
    </div>
  );
}
