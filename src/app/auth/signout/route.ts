import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createClient } from "@/supabase-clients/server";

export async function POST() {
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut();

  if (error) {
    const cookieStore = await cookies();
    const allCookies = cookieStore.getAll();
    for (const cookie of allCookies) {
      if (cookie.name.startsWith("sb-")) {
        cookieStore.delete(cookie.name);
      }
    }
  }

  return NextResponse.json({ success: true });
}
