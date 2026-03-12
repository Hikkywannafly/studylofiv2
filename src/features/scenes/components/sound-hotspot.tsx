"use client";

import { useRef, useState } from "react";
import { SliderInput } from "@/components/primitives";
import { cn } from "@/lib/utils";
import { ANIMATION, HOTSPOT, POPOVER } from "../constants";
import type { SoundHotspot as SoundHotspotType } from "../types";

interface SoundHotspotProps {
  hotspot: SoundHotspotType;
  isActive: boolean;
  volume: number;
  onToggle: () => void;
  onVolumeChange: (volume: number) => void;
}

export function SoundHotspot({
  hotspot,
  isActive,
  volume,
  onToggle,
  onVolumeChange,
}: SoundHotspotProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isClicking, setIsClicking] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const hoverTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const accentColor = hotspot.color || "#60a5fa";

  const handleMouseEnter = () => {
    // Clear any pending hide timeout
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
      hoverTimeoutRef.current = null;
    }
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    // Delay hiding popover to allow smooth transition to popover
    hoverTimeoutRef.current = setTimeout(() => {
      setIsHovered(false);
    }, 100); // 100ms delay
  };

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    // Trigger click animation
    setIsClicking(true);
    setTimeout(() => setIsClicking(false), ANIMATION.HOTSPOT_CLICK_DURATION);

    onToggle();
  };

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: Container needs mouse handlers for popover hover state
    <div
      ref={containerRef}
      className="pointer-events-auto absolute z-[99999] flex flex-col items-center"
      style={{
        left: hotspot.position.left,
        top: hotspot.position.top,
        transform: "translate(-50%, -50%)",
      }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Circle Button */}
      <button
        type="button"
        className={cn(
          "relative flex items-center justify-center",
          "cursor-pointer rounded-full",
          "transition-all duration-200 ease-in-out",
        )}
        style={{
          width: `${HOTSPOT.CIRCLE_SIZE}px`,
          height: `${HOTSPOT.CIRCLE_SIZE}px`,
          backgroundColor: "transparent",
          border: `${HOTSPOT.BORDER_WIDTH}px solid ${HOTSPOT.BORDER_COLOR}`,
          boxShadow: isActive
            ? `0 0 ${HOTSPOT.SHADOW_BLUR}px ${accentColor}${Math.round(HOTSPOT.SHADOW_OPACITY * 100)}`
            : "0 0 8px rgba(0, 0, 0, 0.2)",
          transform: isClicking ? "scale(0.85)" : "scale(1)",
        }}
        onClick={handleClick}
        aria-label={`${isActive ? "Deactivate" : "Activate"} ${hotspot.label}`}
      >
        {/* Click ripple effect */}
        {isClicking && (
          <span
            className="absolute inset-0 animate-ping rounded-full"
            style={{
              backgroundColor: accentColor,
              opacity: 0.6,
              animationDuration: `${ANIMATION.HOTSPOT_RIPPLE_DURATION}ms`,
            }}
          />
        )}

        {/* Inner active dot */}
        {isActive && (
          <div
            className="rounded-full transition-all duration-200 ease-in-out"
            style={{
              width: `${HOTSPOT.DOT_SIZE}px`,
              height: `${HOTSPOT.DOT_SIZE}px`,
              backgroundColor: accentColor,
              boxShadow: `0 0 6px ${accentColor}`,
            }}
          />
        )}
      </button>

      {/* Popover Card - Shows on hover */}
      <div
        className={cn(
          "absolute top-full mt-2",
          "pointer-events-auto",
          `transition-all duration-[${ANIMATION.POPOVER_TRANSITION}ms] ease-in-out`,
          isHovered
            ? "visible translate-y-0 opacity-100"
            : "-translate-y-2 invisible opacity-0",
        )}
      >
        {/* Arrow */}
        <div
          className="-top-1.5 -translate-x-1/2 absolute left-1/2"
          style={{
            width: 0,
            height: 0,
            borderLeft: `${POPOVER.ARROW_SIZE}px solid transparent`,
            borderRight: `${POPOVER.ARROW_SIZE}px solid transparent`,
            borderBottom: `${POPOVER.ARROW_SIZE}px solid ${POPOVER.BACKGROUND_COLOR}`,
          }}
        />

        {/* Popover Card */}
        <div
          className={cn("flex flex-col", "overflow-hidden rounded-xl", "p-3")}
          style={{
            backgroundColor: POPOVER.BACKGROUND_COLOR,
          }}
        >
          {/* Label */}
          <h6
            className="whitespace-nowrap text-center font-semibold"
            style={{
              fontSize: "14px",
              color: "rgba(255, 255, 255, 0.9)",
            }}
          >
            {hotspot.label}
          </h6>

          {/* Active State - Volume Control */}
          {isActive && (
            <div className="mt-2 space-y-1.5" style={{ width: "160px" }}>
              <SliderInput
                value={volume}
                min={0}
                max={100}
                step={1}
                onChange={(v) => {
                  onVolumeChange(v);
                }}
                onClick={(e) => e.stopPropagation()}
                ariaLabel={`${hotspot.label} volume`}
                color={accentColor}
              />
              <div className="flex items-center justify-end text-xs">
                <span
                  className="font-semibold tabular-nums"
                  style={{ color: accentColor }}
                >
                  {volume}%
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
