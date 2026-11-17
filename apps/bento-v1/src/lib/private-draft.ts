import "server-only";
import { redirect } from "next/navigation";
import type { Locale } from "./locale";
import { readDraft } from "./menu";
import { createSupabaseServerClient, getSupabaseUser, isSupabaseConfigured } from "./supabase";

export async function loadPrivateDraft(locale: Locale, restaurantId: string, preview = false) {
  if (!isSupabaseConfigured()) return { problem: "configured" } as const;
  try {
    const client = await createSupabaseServerClient();
    const user = await getSupabaseUser(client);
    if (user) {
      const draft = await readDraft(client, user.id, restaurantId);
      return draft ? { draft } : { problem: "missingDraftHint" } as const;
    }
  } catch {
    return { problem: "offline" } as const;
  }
  const resume = `/manage/${restaurantId}${preview ? "/preview" : ""}`;
  redirect(`/${locale}/manage?resume=${encodeURIComponent(resume)}`);
}
