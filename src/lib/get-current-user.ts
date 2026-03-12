import { createClient } from "@/supabase-clients/client";

/**
 * Get current user ID from browser Supabase client.
 * Use this in non-React contexts (Zustand stores, utilities).
 * For React components, use `useAuthStore()` hook instead.
 */
export async function getCurrentUserId(): Promise<string | null> {
  const supabase = createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();
  return session?.user?.id ?? null;
}
