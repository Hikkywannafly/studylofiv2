"use client";

import { motion } from "motion/react";

export function AnimatedClock({
  className,
  active = false,
}: {
  className?: string;
  active?: boolean;
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <circle cx="12" cy="12" r="10" />
      {/* Translate to center, then rotate from origin */}
      <g transform="translate(12, 12)">
        {/* Minute hand — points up (12 o'clock) */}
        <motion.line
          x1="0"
          y1="0"
          x2="0"
          y2="-6"
          animate={active ? { rotate: 360 } : { rotate: 0 }}
          transition={
            active
              ? {
                  duration: 60,
                  repeat: Number.POSITIVE_INFINITY,
                  ease: "linear",
                }
              : { duration: 0.5 }
          }
          style={{ transformOrigin: "0px 0px" }}
        />
        {/* Hour hand — points to 3 o'clock */}
        <motion.line
          x1="0"
          y1="0"
          x2="4"
          y2="0"
          animate={active ? { rotate: 360 } : { rotate: 0 }}
          transition={
            active
              ? {
                  duration: 3600,
                  repeat: Number.POSITIVE_INFINITY,
                  ease: "linear",
                }
              : { duration: 0.5 }
          }
          style={{ transformOrigin: "0px 0px" }}
        />
      </g>
    </svg>
  );
}
