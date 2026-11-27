import "server-only";

import { createServerClient } from "@supabase/ssr";
import { isAuthSessionMissingError } from "@supabase/supabase-js";
import { createClient } from "@supabase/supabase-js";
import type { SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

const inactiveSessionCodes = new Set([
  "bad_jwt",
  "refresh_token_already_used",
  "refresh_token_not_found",
  "session_expired",
  "session_not_found",
  "user_not_found",
]);

export function getSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();

  return url && publishableKey?.startsWith("sb_publishable_") ? { url, publishableKey } : null;
}

export function isSupabaseConfigured() {
  return getSupabaseConfig() !== null;
}

export function createSupabasePublicClient() {
  const config = getSupabaseConfig();
  if (!config) throw new Error("Supabase is not configured");
  return createClient(config.url, config.publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store", redirect: "error" }) },
  });
}

export async function createSupabaseServerClient({ requireWritableCookies = false } = {}) {
  const config = getSupabaseConfig();
  if (!config) throw new Error("Supabase environment is not configured.");

  const cookieStore = await cookies();

  return createServerClient(config.url, config.publishableKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch (error) {
          if (requireWritableCookies) throw error;
          // Server Components cannot write cookies. The proxy handles refreshes for management routes.
        }
      },
    },
    global: {
      fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }),
    },
  });
}

export async function getSupabaseUser(client?: SupabaseClient) {
  const supabase = client ?? (await createSupabaseServerClient());
  const { data, error } = await supabase.auth.getUser();

  if (error) {
    if (isAuthSessionMissingError(error) || (error.code && inactiveSessionCodes.has(error.code))) {
      return null;
    }
    throw error;
  }

  return data.user;
}
