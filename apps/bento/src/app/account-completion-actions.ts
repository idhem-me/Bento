"use server";

import type { AuthError } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { accountEmailRedirect, accountResumeCookie } from "@/lib/account";
import {
  accountTokenPattern, minimumAccountPasswordLength, type AccountCompletion, type AccountCompletionState,
} from "@/lib/account-completion";
import { isLocale, type Locale } from "@/lib/locale";
import { manageReturnPath } from "@/lib/menu-values";
import { createSupabasePublicClient, getSupabaseConfig } from "@/lib/supabase";

function canRetry(error: AuthError) {
  return !error.status || error.status >= 500 || error.status === 429;
}

export async function completeAccount(locale: Locale, kind: AccountCompletion, _previous: AccountCompletionState,
  form: FormData): Promise<AccountCompletionState> {
  const token = form.get("token_hash");
  if (!isLocale(locale) || (kind !== "confirm" && kind !== "reset-password") ||
    typeof token !== "string" || !accountTokenPattern.test(token)) return { problem: "link" };
  const config = getSupabaseConfig();
  if (!config || !accountEmailRedirect(locale, kind, config.url)) return { problem: "offline" };

  const password = form.get("password");
  if (kind === "reset-password") {
    if (typeof password !== "string" || [...password].length < minimumAccountPasswordLength ||
      new TextEncoder().encode(password).length > 72) return { problem: "password" };
    if (password !== form.get("password_confirmation")) return { problem: "mismatch" };
  }

  let verified = false;
  try {
    // The email token grants one operation. Its Supabase session stays in this client.
    const client = createSupabasePublicClient();
    const { data, error } = await client.auth.verifyOtp({
      type: kind === "confirm" ? "signup" : "recovery",
      token_hash: token,
    });
    if (error) return { problem: canRetry(error) ? "offline" : "link" };
    if (!data.session) return { problem: "link" };
    verified = true;
    try {
      if (kind === "reset-password" && typeof password === "string") {
        const result = await client.auth.updateUser({ password });
        if (result.error) return { problem: "reset-failed" };
      }
    } finally {
      // A cleanup failure cannot undo an already confirmed address or password change.
      await client.auth.signOut({ scope: "local" }).catch(() => undefined);
    }
  } catch {
    return { problem: verified && kind === "reset-password" ? "reset-failed" : "offline" };
  }

  const cookieStore = await cookies();
  const resume = manageReturnPath(cookieStore.get(accountResumeCookie)?.value);
  cookieStore.delete(accountResumeCookie);
  const query = new URLSearchParams({ account: kind === "confirm" ? "confirmed" : "password-reset" });
  if (resume !== "/manage") query.set("resume", resume);
  redirect(`/${locale}/manage?${query}`);
}
