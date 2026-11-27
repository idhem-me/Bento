"use server";

import { cookies } from "next/headers";
import {
  accountEmailRedirect, accountResumeCookie, accountResumeCookieOptions,
} from "@/lib/account";
import { minimumAccountPasswordLength } from "@/lib/account-completion";
import { isAccountRequestKind, type AccountRequestState } from "@/lib/account-request";
import { isLocale } from "@/lib/locale";
import { manageReturnPath } from "@/lib/menu-values";
import { createSupabasePublicClient, getSupabaseConfig } from "@/lib/supabase";

export async function requestAccountEmail(
  locale: string, kind: string, resume: string, _state: AccountRequestState, form: FormData,
): Promise<AccountRequestState> {
  if (!isLocale(locale) || !isAccountRequestKind(kind)) return { problem: "unavailable" };

  const submittedAddress = form.get("email");
  const email = typeof submittedAddress === "string" ? submittedAddress.trim() : "";
  if (email.length > 254 || !/^[^\s@\p{C}]+@[^\s@\p{C}]+$/u.test(email)) return { problem: "email" };

  const submittedPassword = form.get("password");
  const password = typeof submittedPassword === "string" ? submittedPassword : "";
  if (kind === "register" && (password.length > 72 || [...password].length < minimumAccountPasswordLength ||
    new TextEncoder().encode(password).length > 72)) return { problem: "password" };

  const config = getSupabaseConfig();
  if (!config) return { problem: "unavailable" };
  const redirectTo = accountEmailRedirect(locale, kind === "forgot-password" ? "reset-password" : "confirm", config.url);
  if (!redirectTo) return { problem: "unavailable" };

  try {
    const { auth } = createSupabasePublicClient();
    const response = kind === "forgot-password" ? await auth.resetPasswordForEmail(email, { redirectTo }) :
      kind === "resend" ? await auth.resend({ type: "signup", email, options: { emailRedirectTo: redirectTo } }) :
        await auth.signUp({ email, password, options: { emailRedirectTo: redirectTo } });
    if (response.error?.status === 0) return { problem: "unavailable" };

    // Provider responses about accounts and per-address delivery share one acknowledgement.
    const cookieStore = await cookies();
    cookieStore.set(accountResumeCookie, manageReturnPath(resume), accountResumeCookieOptions(redirectTo));
    return { received: true };
  } catch {
    return { problem: "unavailable" };
  }
}
