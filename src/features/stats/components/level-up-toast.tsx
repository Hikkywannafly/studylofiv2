"use client";

import { Sparkles } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

interface LevelUpToastProps {
  isOpen: boolean;
  onClose: () => void;
  newLevel: number;
  newTitle: string;
}

export function LevelUpToast({
  isOpen,
  onClose,
  newLevel,
  newTitle,
}: LevelUpToastProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: -40, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.9 }}
          transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
          onAnimationComplete={(def) => {
            // Auto-dismiss after 4 seconds
            if (def === "animate") {
              setTimeout(onClose, 4000);
            }
          }}
          className="-translate-x-1/2 pointer-events-auto fixed top-8 left-1/2 z-50"
        >
          <button
            type="button"
            onClick={onClose}
            className="flex items-center gap-3 rounded-2xl bg-black/80 px-5 py-3 shadow-2xl backdrop-blur-xl transition-transform hover:scale-105"
          >
            <motion.div
              animate={{
                rotate: [0, -10, 10, -10, 0],
                scale: [1, 1.2, 1],
              }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <Sparkles className="size-6 text-yellow-400" />
            </motion.div>
            <div className="text-left">
              <div className="font-bold text-sm text-yellow-300">Level Up!</div>
              <div className="text-white/80 text-xs">
                Level {newLevel} — {newTitle}
              </div>
            </div>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
