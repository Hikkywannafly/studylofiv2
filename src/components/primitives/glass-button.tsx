"use client";

import { cva, type VariantProps } from "class-variance-authority";
import type * as React from "react";
import { cn } from "@/lib/utils";

const glassButtonVariants = cva(
  "flex items-center justify-center rounded-lg backdrop-blur-md transition-all duration-200",
  {
    variants: {
      variant: {
        default: "bg-black/20 text-white/60 hover:bg-black/40 hover:text-white",
        active: "bg-white/20 text-white hover:bg-white/30",
        danger: "bg-red-500/20 text-white hover:bg-red-500/40",
      },
      size: {
        sm: "h-[36px] w-[36px] rounded-lg sm:h-[38px] sm:w-[38px]",
        md: "h-[36px] w-[36px] rounded-lg sm:h-[40px] sm:w-[40px] sm:rounded-xl",
        lg: "h-[40px] w-[40px] rounded-xl sm:h-[44px] sm:w-[44px]",
        xl: "h-[48px] w-[48px] rounded-xl sm:h-[56px] sm:w-[56px] sm:rounded-2xl",
        pill: "h-[36px] w-auto gap-1.5 rounded-xl px-2 sm:h-[40px] sm:rounded-xl sm:px-3",
        pillxl:
          "h-[36px] w-auto gap-1.5 rounded-xl px-3 sm:h-[40px] sm:rounded-xl sm:px-4",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
    },
  },
);

interface GlassButtonProps
  extends React.ComponentPropsWithoutRef<"button">,
    VariantProps<typeof glassButtonVariants> {}

export function GlassButton({
  className,
  variant,
  size,
  ...props
}: GlassButtonProps) {
  return (
    <button
      type="button"
      className={cn(glassButtonVariants({ variant, size }), className)}
      {...props}
    />
  );
}

export { glassButtonVariants };
