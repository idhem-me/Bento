"use server";

import { revalidatePath } from "next/cache";
import { isLocale } from "@/lib/locale";
import { uuidPattern } from "@/lib/menu-values";
import { createSupabaseServerClient, getSupabaseUser } from "@/lib/supabase";
import { isAutomaticTranslationEnabled } from "@/lib/translation-mode";
import {
  translationLength, translationsPath, type MenuTranslation, type TranslationState,
} from "@/lib/translations";

export async function updateTranslation(
  locale: string,
  restaurantId: string,
  target: Pick<MenuTranslation, "id" | "revision" | "field">,
  previous: TranslationState,
  form: FormData,
): Promise<TranslationState> {
  const { saveCount } = previous;
  if (!isLocale(locale) || !uuidPattern.test(restaurantId) || !uuidPattern.test(target.id) ||
    !Number.isSafeInteger(target.revision) || target.revision < 0) return { saveCount, problem: "denied" };

  const intent = form.get("intent");
  if (intent !== "save" && intent !== "confirm" && intent !== "regenerate") return { saveCount, problem: "denied" };
  if (intent === "regenerate" && !isAutomaticTranslationEnabled()) return { saveCount, problem: "manualMode" };

  const submitted = form.get("english");
  const english = intent === "save" && typeof submitted === "string" ? submitted.trim() : null;
  if (intent === "save" && (!english || [...english].length > translationLength(target.field))) {
    return { saveCount, problem: "invalid" };
  }

  try {
    const client = await createSupabaseServerClient({ requireWritableCookies: true });
    if (!await getSupabaseUser(client)) return { saveCount, problem: "signIn" };
    const { error } = await client.rpc("update_menu_translation", {
      target_restaurant: restaurantId, target_text: target.id, expected_revision: target.revision,
      action: intent, english_text: english,
    });
    if (error) {
      const problem = error.code === "40001" ? "stale" : error.code === "42501" ? "denied" : "unknown";
      return { saveCount, problem };
    }
  } catch {
    return { saveCount, problem: "unknown" };
  }

  revalidatePath(`/${locale}${translationsPath(restaurantId)}`);
  revalidatePath("/[locale]/menu/[slug]", "page");
  return { saveCount: intent === "save" ? saveCount + 1 : saveCount, success: intent };
}
