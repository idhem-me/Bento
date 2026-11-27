import "server-only";

import type { Locale } from "./locale";
import { publicMenuUrl } from "./public-menu-url";
import { recipeAccountOrigin, supabaseRecipeTarget } from "./recipe-target";

export const accountResumeCookie = "bento_account_resume";

export function accountEmailRedirect(locale: Locale, kind: "confirm" | "reset-password", supabaseUrl: string) {
  const target = supabaseRecipeTarget(supabaseUrl, process.env.BENTO_HOSTED_SUPABASE_URL);
  const origin = recipeAccountOrigin(publicMenuUrl("", process.env.NEXT_PUBLIC_BASE_URL), target,
    publicMenuUrl("", process.env.BENTO_HOSTED_ACCOUNT_ORIGIN));
  return origin ? `${origin}/${locale}/account/${kind}` : null;
}

export function accountResumeCookieOptions(redirectUrl: string) {
  return {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: redirectUrl.startsWith("https:"),
    maxAge: 60 * 60,
  } as const;
}
