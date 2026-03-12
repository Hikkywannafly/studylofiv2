"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Returns `true` when the user has been idle (no mouse/touch/key activity)
 * for longer than `delay` ms. Resets immediately on any interaction.
 */
export function useIdleHide(delay = 3000): boolean {
  const [isIdle, setIsIdle] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const reset = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setIsIdle(false);
    timerRef.current = setTimeout(() => setIsIdle(true), delay);
  }, [delay]);

  useEffect(() => {
    reset();

    window.addEventListener("mousemove", reset);
    window.addEventListener("mousedown", reset);
    window.addEventListener("keydown", reset);
    window.addEventListener("touchstart", reset, { passive: true });
    window.addEventListener("touchmove", reset, { passive: true });

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      window.removeEventListener("mousemove", reset);
      window.removeEventListener("mousedown", reset);
      window.removeEventListener("keydown", reset);
      window.removeEventListener("touchstart", reset);
      window.removeEventListener("touchmove", reset);
    };
  }, [reset]);

  return isIdle;
}
