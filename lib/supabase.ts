import { createClient } from "@supabase/supabase-js";

/** Normalized project URL (no trailing slash). */
export function getSupabaseProjectUrl(): string | null {
  const raw =
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL ?? "";
  const u = raw.trim().replace(/\/$/, "");
  return u || null;
}

/**
 * Publishable (new dashboards) or legacy anon JWT — safe for browser / RLS-protected calls.
 * Set `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` or `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
 */
export function getSupabasePublishableKey(): string | null {
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
    "";
  return key.trim() || null;
}

/**
 * Server-side admin client (e.g. Storage uploads from Server Actions).
 * Requires **service_role** secret from Supabase → Project Settings → API (not the publishable key).
 */
export function getSupabaseService() {
  const url = getSupabaseProjectUrl();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
