import "server-only";
import { redirect } from "next/navigation";
import type { Locale } from "./locale";
import { readDraft, readLiveDishIds } from "./menu";
import { createSupabaseServerClient, getSupabaseUser, isSupabaseConfigured } from "./supabase";

export async function loadPrivateDraft(locale: Locale, restaurantId: string, page?: "preview" | "service" | "catalogue") {
  if (!isSupabaseConfigured()) return { problem: "configured" } as const;
  try {
    const client = await createSupabaseServerClient();
    const user = await getSupabaseUser(client);
    if (user) {
      const draft = await readDraft(client, user.id, restaurantId, page === "preview");
      if (!draft) return { problem: "missingDraftHint" } as const;
      const liveDishIds = page === "service" ? await readLiveDishIds(client, restaurantId) : [];
      return { draft, liveDishIds };
    }
  } catch {
    return { problem: "offline" } as const;
  }
  const resume = `/manage/${restaurantId}${page ? `/${page}` : ""}`;
  redirect(`/${locale}/manage?resume=${encodeURIComponent(resume)}`);
}
