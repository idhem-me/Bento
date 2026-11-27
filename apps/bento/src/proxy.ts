import { createServerClient } from "@supabase/ssr";
import type { SetAllCookies } from "@supabase/ssr";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { getSupabaseConfig } from "@/lib/supabase";

export async function proxy(request: NextRequest) {
  const settings = getSupabaseConfig();
  const pendingCookies: Parameters<SetAllCookies>[0] = [];
  const cacheHeaders = new Headers();

  if (settings) {
    const supabase = createServerClient(settings.url, settings.publishableKey, {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(cookiesToSet, headers) {
          for (const cookie of cookiesToSet) {
            request.cookies.set(cookie.name, cookie.value);
            pendingCookies.push(cookie);
          }
          for (const [name, value] of Object.entries(headers)) {
            cacheHeaders.set(name, value);
          }
        },
      },
    });

    // Refresh only. Pages and actions verify the user again before accessing private data.
    await supabase.auth.getClaims();
  }

  const response = NextResponse.next({ request: { headers: request.headers } });
  for (const { name, value, options } of pendingCookies) {
    response.cookies.set(name, value, options);
  }
  cacheHeaders.forEach((value, name) => response.headers.set(name, value));
  if (!response.headers.has("Cache-Control")) {
    response.headers.set("Cache-Control", "private, no-store");
  }

  return response;
}

export const config = {
  matcher: ["/fr/manage/:path*", "/en/manage/:path*"],
};
