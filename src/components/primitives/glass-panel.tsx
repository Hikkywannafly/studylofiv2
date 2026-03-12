"use client";

import { cva, type VariantProps } from "class-variance-authority";
import type * as React from "react";
import { cn } from "@/lib/utils";

const glassPanelVariants = cva("rounded-lg backdrop-blur-md transition-all", {
  variants: {
    variant: {
      default: "bg-black/20",
      muted: "bg-black/10",
      elevated: "bg-black/30 shadow-lg",
    },
    padding: {
      none: "",
      sm: "px-3 py-2",
      md: "px-4 py-3",
      lg: "px-6 py-4",
    },
  },
  defaultVariants: {
    variant: "default",
    padding: "md",
  },
});

interface GlassPanelProps
  extends React.ComponentPropsWithoutRef<"div">,
    VariantProps<typeof glassPanelVariants> {}

export function GlassPanel({
  className,
  variant,
  padding,
  ...props
}: GlassPanelProps) {
  return (
    <div
      className={cn(glassPanelVariants({ variant, padding }), className)}
      {...props}
    />
  );
}

export { glassPanelVariants };
