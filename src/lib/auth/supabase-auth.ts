import type { AuthChangeEvent, Session } from "@supabase/supabase-js";
import { getSupabase, isSupabaseConfigured } from "@/lib/db/supabase";
import type { TierId } from "@/lib/config/tierCatalog";

export { isSupabaseConfigured };

export async function signUp(email: string, password: string, fullName: string) {
  const supabase = getSupabase();
  return supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName } },
  });
}

export async function signIn(email: string, password: string) {
  const supabase = getSupabase();
  return supabase.auth.signInWithPassword({ email, password });
}

export async function signInWithMagicLink(email: string, emailRedirectTo?: string) {
  const supabase = getSupabase();
  const origin =
    emailRedirectTo ??
    (typeof window !== "undefined" ? `${window.location.origin}/auth/callback` : undefined);
  return supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: origin,
    },
  });
}

export async function signInWithGoogle(redirectTo?: string) {
  const supabase = getSupabase();
  const origin =
    redirectTo ??
    (typeof window !== "undefined" ? `${window.location.origin}/auth/callback` : undefined);
  return supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: origin,
    },
  });
}

export async function signOut() {
  const supabase = getSupabase();
  return supabase.auth.signOut();
}

export async function getCurrentSession(): Promise<Session | null> {
  const supabase = getSupabase();
  const { data } = await supabase.auth.getSession();
  return data.session;
}

export function onAuthStateChange(callback: (event: AuthChangeEvent, session: Session | null) => void) {
  const supabase = getSupabase();
  const { data } = supabase.auth.onAuthStateChange(callback);
  return data.subscription;
}

/**
 * Client-side tier updates are permanently disabled to prevent RLS privilege escalation.
 * Subscription tiers are provisioned exclusively via verified server-side Stripe webhooks
 * using the `service_role` key (`SERVER_WEBHOOK_ONLY`).
 */
export async function updateMyTier(
  _tier: TierId | string
): Promise<{ ok: false; error: "SERVER_WEBHOOK_ONLY" }> {
  void _tier;
  return { ok: false, error: "SERVER_WEBHOOK_ONLY" };
}

/**
 * Read-only lookup of the signed-in user's profile (`tier`, `full_name`) via RLS.
 */
export async function getMyProfile(): Promise<{ tier: string; full_name: string | null } | null> {
  if (!isSupabaseConfigured()) return null;
  const supabase = getSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await supabase.from("profiles").select("tier, full_name").eq("id", user.id).single();
  return data ?? null;
}
