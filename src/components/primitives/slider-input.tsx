"use client";

import { cn } from "@/lib/utils";

interface SliderInputProps {
  value: number;
  min?: number;
  max?: number;
  step?: number;
  onChange: (value: number) => void;
  onClick?: (e: React.MouseEvent) => void;
  ariaLabel?: string;
  color?: string;
  className?: string;
}

/**
 * Unified slider across all panels — track + fill + thumb + invisible native input.
 * Default accent: white. Pass `color` (hex/css) for a custom accent.
 */
export function SliderInput({
  value,
  min = 0,
  max = 100,
  step = 1,
  onChange,
  onClick,
  ariaLabel,
  color,
  className,
}: SliderInputProps) {
  const pct = max === min ? 0 : ((value - min) / (max - min)) * 100;

  return (
    <div className={cn("relative flex h-5 w-full items-center", className)}>
      {/* Track */}
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/15">
        {/* Fill */}
        <div
          className="h-full rounded-full transition-none"
          style={{
            width: `${pct}%`,
            background: color
              ? `linear-gradient(90deg, ${color}, ${color}cc)`
              : "rgba(255,255,255,0.65)",
          }}
        />
      </div>

      {/* Thumb */}
      <div
        className="pointer-events-none absolute h-3.5 w-3.5 rounded-full shadow-sm"
        style={{
          left: `calc(${pct}% - 7px)`,
          background: color ?? "white",
          boxShadow: color
            ? `0 0 6px ${color}80, 0 1px 3px rgba(0,0,0,0.4)`
            : "0 1px 3px rgba(0,0,0,0.4)",
        }}
      />

      {/* Invisible native input for interaction */}
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        onClick={onClick}
        aria-label={ariaLabel}
        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
      />
    </div>
  );
}
