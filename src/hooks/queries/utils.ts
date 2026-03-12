/**
 * Race a promise against a timeout.
 * Used in React Query queryFns so a frozen Supabase client fails fast
 * instead of hanging forever — allowing React Query to retry with a
 * fresh client after `useSupabaseHealth` has reset the singleton.
 */
export function withTimeout<T>(promise: Promise<T>, ms = 10_000): Promise<T> {
  return Promise.race([
    promise,
    new Promise<never>((_, reject) =>
      setTimeout(
        () => reject(new Error(`Request timed out after ${ms}ms`)),
        ms,
      ),
    ),
  ]);
}
