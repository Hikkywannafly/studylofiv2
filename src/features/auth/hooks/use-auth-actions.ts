"use client";

import { useState } from "react";
import { useAuthStore } from "@/hooks/use-auth-store";
import { createClient } from "@/supabase-clients/client";

export function useAuthActions() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function clearError() {
    setError(null);
  }

  async function signInWithOTP(email: string) {
    setIsLoading(true);
    setError(null);
    try {
      const supabase = createClient();
      const { error: err } = await supabase.auth.signInWithOtp({
        email,
        options: { shouldCreateUser: true },
      });
      if (err) setError(err.message);
      return !err;
    } finally {
      setIsLoading(false);
    }
  }

  async function verifyOTP(email: string, token: string) {
    setIsLoading(true);
    setError(null);
    try {
      const supabase = createClient();
      const { error: err } = await supabase.auth.verifyOtp({
        email,
        token,
        type: "email",
      });
      if (err) setError(err.message);
      return !err;
    } finally {
      setIsLoading(false);
    }
  }

  async function signInWithGoogle() {
    setIsLoading(true);
    setError(null);
    try {
      const supabase = createClient();
      const { error: err } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (err) setError(err.message);
      return !err;
    } finally {
      setIsLoading(false);
    }
  }

  async function signInWithDiscord() {
    setIsLoading(true);
    setError(null);
    try {
      const supabase = createClient();
      const { error: err } = await supabase.auth.signInWithOAuth({
        provider: "discord",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (err) setError(err.message);
      return !err;
    } finally {
      setIsLoading(false);
    }
  }

  async function signOut() {
    setIsLoading(true);
    setError(null);
    try {
      // Reset local state immediately for instant UI feedback
      useAuthStore.getState().reset();

      // Clear server-side session cookies
      await fetch("/auth/signout", { method: "POST" });

      // Also sign out from Supabase client to clear local tokens
      const supabase = createClient();
      await supabase.auth.signOut();

      return true;
    } catch {
      return true; // Local state already cleared — treat as success
    } finally {
      setIsLoading(false);
    }
  }

  return {
    isLoading,
    error,
    clearError,
    signInWithOTP,
    verifyOTP,
    signInWithGoogle,
    signInWithDiscord,
    signOut,
  };
}
