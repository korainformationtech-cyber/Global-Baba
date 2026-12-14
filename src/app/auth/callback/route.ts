import { NextResponse, type NextRequest } from "next/server";
import { syncBuyerUserFromAuth } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Exchanges Supabase email confirmation or OAuth authorization code for a session cookie,
 * runs fallback Prisma user sync, and redirects safely.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const rawNext = searchParams.get("next");
  const nextPath =
    rawNext && rawNext.startsWith("/") && !rawNext.startsWith("//")
      ? rawNext
      : "/buyer";

  if (!code) {
    const loginUrl = new URL("/login", origin);
    loginUrl.searchParams.set(
      "error",
      "Missing authorization code. Please try signing in again.",
    );
    return NextResponse.redirect(loginUrl);
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    const loginUrl = new URL("/login", origin);
    loginUrl.searchParams.set(
      "error",
      "Supabase environment variables are not configured.",
    );
    return NextResponse.redirect(loginUrl);
  }

  const { data, error } = await supabase.auth.exchangeCodeForSession(code);

  if (error || !data.user) {
    const loginUrl = new URL("/login", origin);
    loginUrl.searchParams.set(
      "error",
      error?.message ?? "Verification failed. Please sign in again.",
    );
    return NextResponse.redirect(loginUrl);
  }

  try {
    await syncBuyerUserFromAuth(data.user);
  } catch {
    // Non-fatal if Prisma migrations have not been run yet; trigger handles DB sync.
  }

  return NextResponse.redirect(new URL(nextPath, origin));
}
