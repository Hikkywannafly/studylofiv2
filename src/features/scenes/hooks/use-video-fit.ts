import { useCallback, useEffect, useState } from "react";

interface VideoRect {
  offsetX: number;
  offsetY: number;
  width: number;
  height: number;
}

const VIDEO_ASPECT_RATIO = 16 / 9;

export function useVideoFit(containerRef: React.RefObject<HTMLElement | null>) {
  const [rect, setRect] = useState<VideoRect>({
    offsetX: 0,
    offsetY: 0,
    width: 0,
    height: 0,
  });

  const calculate = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;

    const cw = el.clientWidth;
    const ch = el.clientHeight;
    const containerRatio = cw / ch;

    let vw: number;
    let vh: number;

    if (containerRatio > VIDEO_ASPECT_RATIO) {
      // Container is wider — video width fills, height is cropped
      vw = cw;
      vh = cw / VIDEO_ASPECT_RATIO;
    } else {
      // Container is taller — video height fills, width is cropped
      vh = ch;
      vw = ch * VIDEO_ASPECT_RATIO;
    }

    setRect({
      offsetX: (cw - vw) / 2,
      offsetY: (ch - vh) / 2,
      width: vw,
      height: vh,
    });
  }, [containerRef]);

  useEffect(() => {
    calculate();

    const observer = new ResizeObserver(calculate);
    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, [calculate, containerRef]);

  return rect;
}
