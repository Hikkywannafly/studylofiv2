"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import {
  createClient,
  getHealthyClient,
  resetClient,
} from "@/supabase-clients/client";
import { useAuthStore } from "./use-auth-store";

/**
 * Monitors browser visibility changes and recovers from frozen Supabase
 * client states.
 *
 * When the user returns to a backgrounded tab the hook:
 *  1. Races `getSession()` against a timeout to see if the client is alive.
 *  2. If frozen → resets the singleton and re-initialises the auth listener.
 *  3. Calls `getUser()` to force a network-level session refresh.
 *
 * Mount once at the app root alongside `useAuthInit()`.
 */
export function useSupabaseHealth() {
  const recoveryInFlight = useRef(false);
  const queryClient = useQueryClient();

  useEffect(() => {
    async function handleVisibilityChange() {
      if (document.visibilityState !== "visible") return;
      if (recoveryInFlight.current) return;

      recoveryInFlight.current = true;

      try {
        // getHealthyClient resets the singleton when it detects a freeze
        const supabase = await getHealthyClient(5_000);

        // Force a real network call to refresh the session cookie
        const { data, error } = await supabase.auth.getUser();

        if (error || !data.user) {
          // Session truly expired — let auth listener handle it
          useAuthStore.getState().reset();
          useAuthStore.setState({ isInitialized: true, isLoading: false });
          return;
        }

        // If the session is still valid, update the store
        const { data: sessionData } = await supabase.auth.getSession();
        if (sessionData.session) {
          useAuthStore.getState().setSession(sessionData.session);
        }
      } catch {
        // Recovery itself failed — force a full reset so the UI doesn't hang
        console.warn("[supabase-health] Recovery failed, resetting client…");
        resetClient();
        const freshClient = createClient();
        const { data } = await freshClient.auth.getSession();
        if (data.session) {
          useAuthStore.getState().setSession(data.session);
        } else {
          useAuthStore.getState().reset();
          useAuthStore.setState({ isInitialized: true, isLoading: false });
        }
      } finally {
        recoveryInFlight.current = false;

        // Always flush queries when tab regains focus.
        // Queries stuck in "Fetching" with a frozen client will never resolve on
        // their own — cancelling them allows React Query to retry with the fresh
        // (possibly just-reset) client.
        await queryClient.cancelQueries();
        await queryClient.invalidateQueries();
        if (process.env.NODE_ENV === "development") {
          console.warn("[supabase-health] Queries flushed on tab focus");
        }
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [queryClient]);
}
