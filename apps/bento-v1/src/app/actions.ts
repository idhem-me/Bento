"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createSupabaseServerClient, getSupabaseUser, isSupabaseConfigured } from "@/lib/supabase";
import { getText, parseDraft, validName, type FormState, type Problem } from "@/lib/draft-form";
import { isLocale } from "@/lib/locale";
import { manageReturnPath, restaurantSlug, uuidPattern } from "@/lib/menu-values";

function revalidateMenu(locale: string, restaurantId: string) {
  const draftPath = `/${locale}/manage/${restaurantId}`;
  revalidatePath(`/${locale}/manage`);
  revalidatePath(draftPath);
  revalidatePath(`${draftPath}/preview`);
  revalidatePath("/[locale]/menu/[slug]", "page");
}

async function connect() {
  if (!isSupabaseConfigured()) return { problem: "configured" } as const;
  try {
    const client = await createSupabaseServerClient({ requireWritableCookies: true });
    const user = await getSupabaseUser(client);
    return user ? { client, user } : { problem: "denied" } as const;
  } catch {
    return { problem: "offline" } as const;
  }
}

export async function signIn(locale: string, resume: string, _state: FormState, form: FormData): Promise<FormState> {
  if (!isLocale(locale)) return { problem: "denied" };
  if (!isSupabaseConfigured()) return { problem: "configured" };
  const email = getText(form, "email");
  const password = form.get("password");
  if (!email || typeof password !== "string" || !password) return { problem: "invalidLogin" };
  try {
    const client = await createSupabaseServerClient({ requireWritableCookies: true });
    const { error } = await client.auth.signInWithPassword({ email, password });
    if (error) return { problem: error.code === "invalid_credentials" ? "invalidCredentials" : "offline" };
  } catch {
    return { problem: "offline" };
  }
  redirect(`/${locale}${manageReturnPath(resume)}`);
}

export async function signOut(locale: string): Promise<FormState> {
  if (!isLocale(locale)) return { problem: "denied" };
  const session = await connect();
  if (session.problem === "denied") redirect(`/${locale}/manage`);
  if (session.problem) return { problem: session.problem };
  try {
    const { error } = await session.client.auth.signOut({ scope: "local" });
    if (error) return { problem: "offline" };
  } catch {
    return { problem: "offline" };
  }
  redirect(`/${locale}/manage`);
}

export async function createRestaurant(
  locale: string, nonce: string, _state: FormState, form: FormData,
): Promise<FormState> {
  if (!isLocale(locale) || !uuidPattern.test(nonce)) return { problem: "denied" };
  const name = getText(form, "restaurantName");
  if (!validName(name)) return { problem: "invalidName", field: "restaurantName" };
  const session = await connect();
  if (session.problem) return { problem: session.problem };

  let id: string | undefined;
  let slug = restaurantSlug(name, nonce);
  try {
    for (let attempt = 0; attempt < 2; attempt++) {
      const { data, error } = await session.client.from("restaurants").insert({ name, slug })
        .select("id").single<{ id: string }>();
      if (data) {
        id = data.id;
        break;
      }

      const previous = await session.client.from("restaurants").select("id")
        .eq("slug", slug).eq("owner_id", session.user.id).maybeSingle<{ id: string }>();
      if (previous.data) {
        id = previous.data.id;
        break;
      }
      if (previous.error || error?.code !== "23505") break;
      slug = restaurantSlug(name, randomUUID());
    }
  } catch {
    return { problem: "unknownSave" };
  }
  if (!id) return { problem: "unknownSave" };
  revalidatePath(`/${locale}/manage`);
  redirect(`/${locale}/manage/${id}`);
}

type EditorTarget = { restaurant: string; category: string | null; dish: string | null; revision: number };

export async function saveDish(
  locale: string, target: EditorTarget, _state: FormState, form: FormData,
): Promise<FormState> {
  if (!isLocale(locale) || !uuidPattern.test(target.restaurant)) return { problem: "denied" };
  const input = parseDraft(form, locale);
  if (!input.ok) return input.state;
  const session = await connect();
  if (session.problem) return { problem: session.problem };
  try {
    const { error } = await session.client.rpc("save_first_dish", {
      target_restaurant: target.restaurant,
      target_category: target.category,
      target_dish: target.dish,
      restaurant_name: input.restaurantName,
      category_name: input.category,
      dish_name: input.dish,
      dish_description: input.description,
      dish_price_cents: input.price,
      new_slug: null,
      expected_revision: target.revision,
    });
    if (error) {
      const problem: Problem = error.code === "40001" ? "stale" :
        error.code === "42501" ? "denied" : "unknownSave";
      return { problem };
    }
  } catch {
    return { problem: "unknownSave" };
  }
  revalidateMenu(locale, target.restaurant);
  redirect(`/${locale}/manage/${target.restaurant}?saved=1`);
}

export async function publishDraft(
  locale: string, restaurantId: string, revision: number,
): Promise<FormState> {
  if (!isLocale(locale) || !uuidPattern.test(restaurantId) || !Number.isSafeInteger(revision)) {
    return { problem: "denied" };
  }
  const session = await connect();
  if (session.problem) return { problem: session.problem };
  let problem: Problem | undefined;
  try {
    const { error } = await session.client.rpc("publish_menu", {
      target_restaurant: restaurantId, expected_revision: revision,
    });
    if (error) {
      problem = error.code === "40001" ? "stalePublish" : error.code === "42501" ? "denied" :
        error.code === "23514" ? "incomplete" : "unknownPublish";
    }
  } catch {
    problem = "unknownPublish";
  }

  if (problem === "unknownPublish" || problem === "stalePublish") {
    try {
      const current = await session.client.from("restaurants").select("published_revision")
        .eq("id", restaurantId).eq("owner_id", session.user.id).maybeSingle<{ published_revision: number | null }>();
      if (!current.error && current.data?.published_revision === revision) problem = undefined;
    } catch {
      // A failed status check leaves the outcome unconfirmed.
    }
  }
  if (problem) return { problem };
  revalidateMenu(locale, restaurantId);
  redirect(`/${locale}/manage/${restaurantId}/preview`);
}
