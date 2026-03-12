"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface Position {
  x: number;
  y: number;
}

interface UseDraggableOptions {
  initialPosition?: Position;
  onDragStart?: () => void;
  onDragEnd?: (position: Position) => void;
  storageKey?: string;
}

export function useDraggable({
  initialPosition = { x: 0, y: 0 },
  onDragStart,
  onDragEnd,
  storageKey,
}: UseDraggableOptions = {}) {
  const [position, setPosition] = useState<Position>(initialPosition);
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef<HTMLDivElement>(null);
  const offsetRef = useRef<Position>({ x: 0, y: 0 });

  // Load saved position from localStorage
  useEffect(() => {
    if (storageKey && typeof window !== "undefined") {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        try {
          const savedPosition = JSON.parse(saved);
          setPosition(savedPosition);
        } catch (e) {
          console.error("Failed to parse saved position:", e);
        }
      }
    }
  }, [storageKey]);

  // Save position to localStorage
  const savePosition = useCallback(
    (pos: Position) => {
      if (storageKey && typeof window !== "undefined") {
        localStorage.setItem(storageKey, JSON.stringify(pos));
      }
    },
    [storageKey],
  );

  const handleDragStart = useCallback(
    (clientX: number, clientY: number) => {
      if (!dragRef.current) return;

      const rect = dragRef.current.getBoundingClientRect();
      // Offset from element center so saved position = center coords,
      // keeping the element anchored at its center when content size changes
      offsetRef.current = {
        x: clientX - (rect.left + rect.width / 2),
        y: clientY - (rect.top + rect.height / 2),
      };

      setIsDragging(true);
      onDragStart?.();
    },
    [onDragStart],
  );

  const handleDragMove = useCallback(
    (clientX: number, clientY: number) => {
      if (!isDragging) return;

      const newX = clientX - offsetRef.current.x;
      const newY = clientY - offsetRef.current.y;

      setPosition({ x: newX, y: newY });
    },
    [isDragging],
  );

  const handleDragEnd = useCallback(() => {
    if (!isDragging) return;

    setIsDragging(false);
    savePosition(position);
    onDragEnd?.(position);
  }, [isDragging, position, onDragEnd, savePosition]);

  // Mouse events
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      handleDragMove(e.clientX, e.clientY);
    };

    const handleMouseUp = () => {
      handleDragEnd();
    };

    if (isDragging) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);

      return () => {
        document.removeEventListener("mousemove", handleMouseMove);
        document.removeEventListener("mouseup", handleMouseUp);
      };
    }
  }, [isDragging, handleDragMove, handleDragEnd]);

  // Touch events
  useEffect(() => {
    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        const touch = e.touches[0];
        handleDragMove(touch.clientX, touch.clientY);
      }
    };

    const handleTouchEnd = () => {
      handleDragEnd();
    };

    if (isDragging) {
      document.addEventListener("touchmove", handleTouchMove);
      document.addEventListener("touchend", handleTouchEnd);

      return () => {
        document.removeEventListener("touchmove", handleTouchMove);
        document.removeEventListener("touchend", handleTouchEnd);
      };
    }
  }, [isDragging, handleDragMove, handleDragEnd]);

  const resetPosition = useCallback(() => {
    setPosition(initialPosition);
    savePosition(initialPosition);
  }, [initialPosition, savePosition]);

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      // Don't intercept clicks on interactive elements or inside modals/dialogs.
      // React portals bubble events through the React tree, so mousedown inside
      // a dialog (e.g. TagModal) would otherwise trigger the timer drag.
      const target = e.target as HTMLElement;
      if (
        target.closest(
          'button, input, select, a, [role="dialog"], [draggable="true"]',
        )
      )
        return;
      e.preventDefault();
      handleDragStart(e.clientX, e.clientY);
    },
    [handleDragStart],
  );

  const handleTouchStart = useCallback(
    (e: React.TouchEvent) => {
      if (e.touches.length > 0) {
        const touch = e.touches[0];
        handleDragStart(touch.clientX, touch.clientY);
      }
    },
    [handleDragStart],
  );

  return {
    ref: dragRef,
    position,
    isDragging,
    resetPosition,
    dragHandleProps: {
      onMouseDown: handleMouseDown,
      onTouchStart: handleTouchStart,
      style: { cursor: isDragging ? "grabbing" : "grab" },
    },
  };
}
