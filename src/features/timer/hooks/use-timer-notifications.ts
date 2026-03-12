"use client";

import { useCallback, useEffect, useState } from "react";
import type { TimerMode } from "../types";

export interface UseTimerNotificationsReturn {
  permissionState: NotificationPermission;
  showNotification: (mode: TimerMode) => void;
  requestPermission: () => Promise<void>;
}

/**
 * Custom hook for managing browser notifications
 * Handles permission requests and notification display
 */
export function useTimerNotifications(): UseTimerNotificationsReturn {
  const [permissionState, setPermissionState] =
    useState<NotificationPermission>("default");

  // Initialize permission state
  useEffect(() => {
    if (typeof Notification !== "undefined") {
      setPermissionState(Notification.permission);
    }
  }, []);

  const requestPermission = useCallback(async () => {
    if (typeof Notification === "undefined") return;

    try {
      const permission = await Notification.requestPermission();
      setPermissionState(permission);
    } catch (error) {
      console.error("Failed to request notification permission:", error);
    }
  }, []);

  const showNotification = useCallback((mode: TimerMode) => {
    // Skip if notifications aren't supported or permitted
    if (
      typeof Notification === "undefined" ||
      Notification.permission !== "granted"
    ) {
      return;
    }

    try {
      const title = "StudyLofi Timer";
      const body =
        mode === "focus"
          ? "Focus session complete!"
          : mode === "shortBreak"
            ? "Short break complete!"
            : "Long break complete!";

      new Notification(title, {
        body,
        icon: "/icon.png",
        badge: "/icon.png",
      });
    } catch (error) {
      console.error("Failed to show notification:", error);
    }
  }, []);

  return { permissionState, showNotification, requestPermission };
}
