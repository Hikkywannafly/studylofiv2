"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/supabase";

type TypedClient = SupabaseClient<Database>;

let client: TypedClient | null = null;

function getEnvVars() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!(supabaseUrl && supabaseAnonKey)) {
    throw new Error(
      "Missing Supabase environment variables. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    );
  }
  return { supabaseUrl, supabaseAnonKey };
}

export function createClient(): TypedClient {
  if (client) return client;

  const { supabaseUrl, supabaseAnonKey } = getEnvVars();
  client = createBrowserClient<Database>(supabaseUrl, supabaseAnonKey);

  if (process.env.NODE_ENV === "development") {
    console.log(
      `[supabase] Browser client created → ${supabaseUrl.replace(/https?:\/\//, "").split(".")[0]}…supabase.co`,
    );
  }

  return client;
}

export function resetClient(): void {
  if (process.env.NODE_ENV === "development") {
    console.log("[supabase] Client reset");
  }
  client = null;
}

export async function getHealthyClient(
  timeoutMs = 5_000,
): Promise<TypedClient> {
  const supabase = createClient();

  try {
    await Promise.race([
      supabase.auth.getSession(),
      new Promise<never>((_, reject) =>
        setTimeout(
          () => reject(new Error("Supabase client frozen")),
          timeoutMs,
        ),
      ),
    ]);
    return supabase;
  } catch {
    console.warn("[supabase] Client frozen, resetting…");
    resetClient();
    return createClient();
  }
}
