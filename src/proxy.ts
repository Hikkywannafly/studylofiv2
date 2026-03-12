import { type NextRequest, NextResponse } from "next/server";
import { updateSession } from "@/supabase-clients/middleware";

export default async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Strip legacy locale prefix (e.g. /en/pomodoro → /pomodoro)
  const localeMatch = pathname.match(/^\/(en|vi|ja|ko)(\/.*)?$/);
  if (localeMatch) {
    const newPath = localeMatch[2] || "/";
    const url = request.nextUrl.clone();
    url.pathname = newPath;
    return NextResponse.redirect(url);
  }

  // Skip static assets and internal Next.js routes
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api/") ||
    pathname.includes(".") // static files (.js, .css, .ico, etc.)
  ) {
    return NextResponse.next();
  }

  const response = NextResponse.next();
  return await updateSession(request, response);
}
