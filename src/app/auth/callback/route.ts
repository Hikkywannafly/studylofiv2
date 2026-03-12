import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";

/**
 * OAuth callback handler.
 * NOTE: We create a Supabase client inline here instead of reusing
 * server.ts because cookies MUST be set directly on the redirect
 * Response object — the next/headers cookies() API does not transfer
 * cookies to redirect responses.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/";

  if (code) {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (supabaseUrl && supabaseAnonKey) {
      // Create the redirect response FIRST so we can bind cookies directly to it
      const response = NextResponse.redirect(`${origin}${next}`, 303);

      const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(cookiesToSet) {
            // Write session cookies directly onto the redirect response
            cookiesToSet.forEach(({ name, value, options }) => {
              response.cookies.set(name, value, options);
            });
          },
        },
      });

      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error) {
        return response;
      }
      console.error("[auth/callback] Exchange error:", error.message);
    }
  }

  return NextResponse.redirect(`${origin}/?auth_error=1`, 303);
}
