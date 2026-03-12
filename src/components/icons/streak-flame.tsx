"use client";

import { motion } from "motion/react";

export function StreakFlame({ className }: { className?: string }) {
  return (
    <motion.svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 400 500"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      initial="initial"
      animate="animate"
    >
      <defs>
        <filter id="flame-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="15" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
        <clipPath id="eye-clip">
          <ellipse cx="0" cy="0" rx="4" ry="8" />
        </clipPath>
      </defs>

      <g transform="translate(200, 300) scale(1.2)">
        {/* Glow Layer */}
        <motion.ellipse
          cx="0"
          cy="50"
          rx="80"
          ry="110"
          fill="rgba(253, 52, 109, 0.4)"
          filter="url(#flame-glow)"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.6, 0.3],
          }}
          transition={{
            duration: 2,
            repeat: Number.POSITIVE_INFINITY,
            ease: "easeInOut",
          }}
        />

        {/* Main Flame Body (Pink/Red) */}
        <motion.path
          fill="rgb(253,52,109)"
          d="M2,162.404 C-50,162.404 -143.086,131.782 -125.086,24.782 C-117.086,-19.218 -75.94,-56.913 -49.94,-83.259 C-23.94,-109.605 -2.206,-162.087 16.414,-161.878 C35.035,-161.67 49.288,-161.078 90.136,-118.07 C102.845,-98.931 125.069,-66.708 134.758,16.325 C148.353,129.626 54,162.404 2,162.404z"
          animate={{
            scaleY: [1, 1.05, 0.98, 1.02, 1],
            scaleX: [1, 0.98, 1.02, 0.99, 1],
            skewX: [0, 1, -1, 0.5, 0],
            y: [0, -4, 2, -2, 0],
          }}
          transition={{
            duration: 2.5,
            repeat: Number.POSITIVE_INFINITY,
            ease: "easeInOut",
          }}
        />

        {/* Inner Core (Yellow/Orange) */}
        <motion.path
          fill="rgb(254,189,105)"
          d="M83.25,31.287 C87.152,1.127 85.892,-11.717 77.726,-29.216 C69.907,-47.494 41.481,-67.804 22.197,-67.804 C4.188,-67.804 -5.818,-52.142 -22.016,-35.52 C-36.957,-19.77 -76.361,-12.5 -77.361,33 C-78.21,71.651 -45.84,92.5 0,92.5 C45.84,92.5 78.662,69.652 83.25,31.287z"
          transform="translate(0, 40) scale(0.9)"
          animate={{
            scaleY: [0.9, 1, 0.85, 0.95, 0.9],
            scaleX: [0.9, 0.85, 1, 0.95, 0.9],
            y: [40, 35, 42, 38, 40],
          }}
          transition={{
            duration: 1.8,
            repeat: Number.POSITIVE_INFINITY,
            ease: "easeInOut",
            delay: 0.1,
          }}
        />

        {/* Eyes Layer */}
        <motion.g
          animate={{
            y: [0, -2, 1, -1, 0],
          }}
          transition={{
            duration: 3,
            repeat: Number.POSITIVE_INFINITY,
            ease: "easeInOut",
          }}
        >
          {/* Left Eye */}
          <path
            fill="rgb(68,49,30)"
            d="M-45,35 C-49.4,35 -53,31.4 -53,27 L-53,9 C-53,4.6 -49.4,1 -45,1 C-40.6,1 -37,4.6 -37,9 L-37,27 C-37,31.4 -40.6,35 -45,35z"
          />
          {/* Right Eye */}
          <path
            fill="rgb(68,49,30)"
            d="M45,35 C40.6,35 37,31.4 37,27 L37,9 C37,4.6 40.6,1 45,1 C49.4,1 53,4.6 53,9 L53,27 C53,31.4 49.4,35 45,35z"
          />
        </motion.g>
      </g>
    </motion.svg>
  );
}
