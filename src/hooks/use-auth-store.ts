"use client";

import type { Session, User } from "@supabase/supabase-js";
import { useEffect } from "react";
import { create } from "zustand";
import { createClient } from "@/supabase-clients/client";
import type { Tables } from "@/types/supabase";

type Profile = Tables<"profiles">;

interface AuthState {
  user: User | null;
  profile: Profile | null;
  session: Session | null;
  isLoading: boolean;
  isInitialized: boolean;
}

interface AuthStore extends AuthState {
  setUser: (user: User | null) => void;
  setProfile: (profile: Profile | null) => void;
  setSession: (session: Session | null) => void;
  setLoading: (loading: boolean) => void;
  reset: () => void;
}

/**
 * Zustand auth store — single source of truth for auth state.
 * React components use `useAuthStore()`, non-React code uses `useAuthStore.getState()`.
 */
export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  profile: null,
  session: null,
  isLoading: true,
  isInitialized: false,

  setUser: (user) => set({ user }),
  setProfile: (profile) => set({ profile }),
  setSession: (session) => set({ session, user: session?.user ?? null }),
  setLoading: (isLoading) => set({ isLoading }),
  reset: () =>
    set({
      user: null,
      profile: null,
      session: null,
      isLoading: false,
      isInitialized: true,
    }),
}));

/**
 * Initialize and listen to Supabase auth state.
 * Mount once in the app root (via AuthInitializer in AppProviders).
 *
 * - Reads session from cookies (no network call) to avoid race conditions
 * - Fetches user profile from DB on login
 * - Listens to onAuthStateChange for real-time updates
 */
export function useAuthInit() {
  const { setSession, setProfile, reset } = useAuthStore();

  useEffect(() => {
    const supabase = createClient();

    async function fetchProfile(userId: string) {
      const { data } = await createClient()
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .single();
      setProfile(data ?? null);
    }

    supabase.auth
      .getSession()
      .then(async ({ data: { session } }) => {
        if (!session) {
          reset();
          return;
        }
        setSession(session);
        await fetchProfile(session.user.id);
        useAuthStore.setState({ isInitialized: true, isLoading: false });
      })
      .catch(() => {
        reset();
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      setSession(session);
      if (session?.user) {
        await fetchProfile(session.user.id);
        useAuthStore.setState({ isInitialized: true, isLoading: false });
      } else {
        reset();
      }
    });

    return () => subscription.unsubscribe();
  }, [setSession, setProfile, reset]);
}
