"use client";

import type * as React from "react";
import { cn } from "@/lib/utils";

interface ModeIndicatorProps
  extends Omit<React.ComponentPropsWithoutRef<"button">, "type"> {
  isActive: boolean;
}

export function ModeIndicator({
  isActive,
  className,
  ...props
}: ModeIndicatorProps) {
  return (
    <button
      type="button"
      className={cn(
        "size-3 rounded-full transition-all duration-300",
        isActive
          ? "scale-125 bg-white shadow-[0_0_10px_rgba(255,255,255,0.5)]"
          : "bg-white/30 hover:bg-white/50",
        className,
      )}
      {...props}
    />
  );
}
