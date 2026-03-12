"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { ANIMATION, HOTSPOT, POPOVER } from "../constants";
import type { ChangePlaceHotspot as ChangePlaceHotspotType } from "../types";

interface ChangePlaceHotspotProps {
  hotspot: ChangePlaceHotspotType;
  activePlaceIndex: number;
  onChangPlace: (index: number) => void;
}

/** Generate SVG path for a pie sector */
function sectorPath(
  cx: number,
  cy: number,
  r: number,
  startDeg: number,
  endDeg: number,
): string {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const x1 = cx + r * Math.cos(toRad(startDeg));
  const y1 = cy + r * Math.sin(toRad(startDeg));
  const x2 = cx + r * Math.cos(toRad(endDeg));
  const y2 = cy + r * Math.sin(toRad(endDeg));
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;
}

export function ChangePlaceHotspot({
  hotspot,
  activePlaceIndex,
  onChangPlace,
}: ChangePlaceHotspotProps) {
  const [isClicking, setIsClicking] = useState(false);
  const [showPopover, setShowPopover] = useState(false);
  const total = hotspot.places.length;

  const size = HOTSPOT.CIRCLE_SIZE + 4;
  const cx = size / 2;
  const cy = size / 2;
  // Outer ring: drawn as SVG stroke, strokeWidth=HOTSPOT.BORDER_WIDTH
  // Ring center radius leaves 1px gap from edge
  const ringR = cx - HOTSPOT.BORDER_WIDTH / 2 - 1;
  // Inner pie fills inside the ring (ring inner edge = ringR - borderWidth/2)
  const innerR = ringR - HOTSPOT.BORDER_WIDTH / 2 - 3;
  // Gap between sectors in degrees
  const gapDeg = total > 1 ? 4 : 0;
  const sectorSpan = 360 / total - gapDeg;

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsClicking(true);
    setTimeout(() => setIsClicking(false), ANIMATION.HOTSPOT_CLICK_DURATION);
    onChangPlace((activePlaceIndex + 1) % total);
  };

  return (
    <>
      {/* biome-ignore lint/a11y/noStaticElementInteractions: wrapper div for tooltip hover detection; interactive element is the button inside */}
      <div
        className="pointer-events-auto absolute z-[99999]"
        style={{
          left: hotspot.position.left,
          top: hotspot.position.top,
          transform: "translate(-50%, -50%)",
        }}
        onMouseEnter={() => setShowPopover(true)}
        onMouseLeave={() => setShowPopover(false)}
      >
        {/* Tooltip above */}
        <AnimatePresence>
          {showPopover && (
            <motion.div
              initial={{ opacity: 0, y: 4, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 4, scale: 0.95 }}
              transition={{ duration: 0.12 }}
              className="-translate-x-1/2 absolute bottom-full left-1/2 mb-2.5 whitespace-nowrap"
            >
              <div
                className="rounded-xl px-3 py-2 shadow-xl"
                style={{ backgroundColor: POPOVER.BACKGROUND_COLOR }}
              >
                <p className="text-center font-bold text-sm text-white">
                  {hotspot.label}
                </p>
                <p className="text-center text-white/50 text-xs">
                  {hotspot.places[activePlaceIndex]?.label}
                </p>
              </div>
              <div
                className="-translate-x-1/2 absolute top-full left-1/2"
                style={{
                  width: 0,
                  height: 0,
                  borderLeft: "5px solid transparent",
                  borderRight: "5px solid transparent",
                  borderTop: `5px solid ${POPOVER.BACKGROUND_COLOR}`,
                }}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Circle button — no CSS border; ring is drawn inside SVG for pixel-perfect alignment */}
        <button
          type="button"
          className="relative flex items-center justify-center rounded-full"
          style={{
            width: `${size}px`,
            height: `${size}px`,
            backgroundColor: "transparent",
            transform: isClicking ? "scale(0.85)" : "scale(1)",
            transition: "transform 150ms ease",
          }}
          onClick={handleClick}
          aria-label={`${hotspot.label}: ${hotspot.places[activePlaceIndex]?.label}`}
        >
          {/*
            Single SVG:
            1. Outer ring (stroke) — same visual as SoundHotspot border
            2. Inner pie — N equal sectors, rotated 90° so sector 0 = left half
          */}
          <svg width={size} height={size}>
            {/* Inner pie sectors */}
            <g
              style={{
                transform: "rotate(90deg)",
                transformOrigin: `${cx}px ${cy}px`,
              }}
            >
              {Array.from({ length: total }).map((_, i) => {
                const startDeg = i * (360 / total) + gapDeg / 2;
                const endDeg = startDeg + sectorSpan;
                return (
                  <path
                    key={i}
                    d={sectorPath(cx, cy, innerR, startDeg, endDeg)}
                    fill={
                      i === activePlaceIndex
                        ? "rgba(255,255,255,0.85)"
                        : "transparent"
                    }
                    style={{ transition: "fill 0.25s ease" }}
                  />
                );
              })}
            </g>

            {/* Outer ring — drawn last so it sits on top */}
            <circle
              cx={cx}
              cy={cy}
              r={ringR}
              fill="none"
              stroke={HOTSPOT.BORDER_COLOR}
              strokeWidth={HOTSPOT.BORDER_WIDTH}
            />
          </svg>
        </button>
      </div>
    </>
  );
}
