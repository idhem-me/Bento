"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createSupabaseServerClient, getSupabaseUser, isSupabaseConfigured } from "@/lib/supabase";
import { getText, parseDraft, validName, type FormState, type Problem } from "@/lib/draft-form";
import { catalogueItemPath, type CatalogueTarget } from "@/lib/catalogue";
import { isLocale, type Locale } from "@/lib/locale";
import { manageReturnPath, parseEuroPrice, restaurantSlug, uuidPattern } from "@/lib/menu-values";
import { translationsPath } from "@/lib/translations";

function revalidateMenu(locale: string, restaurantId: string) {
  const draftPath = `/${locale}/manage/${restaurantId}`;
  revalidatePath(`/${locale}/manage`);
  revalidatePath(draftPath);
  revalidatePath(`${draftPath}/preview`);
  revalidatePath(`${draftPath}/service`);
  revalidatePath(`${draftPath}/catalogue`);
  revalidatePath(`/${locale}${translationsPath(restaurantId)}`);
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
    if (error?.code === "email_not_confirmed") return { problem: "emailNotConfirmed" };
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

type EditorTarget = { restaurant: string; category: string | null; dish: string | null; revision: number; price: number | null };

export async function saveDish(
  locale: string, target: EditorTarget, _state: FormState, form: FormData,
): Promise<FormState> {
  if (!isLocale(locale) || !uuidPattern.test(target.restaurant)) return { problem: "denied" };
  const input = parseDraft(form, locale);
  if (!input.ok) return input.state;
  const session = await connect();
  if (session.problem) return { problem: session.problem };
  try {
    const { error } = await session.client.rpc("save_first_dish_checked", {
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
      expected_price_cents: target.price,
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

type ServiceTarget = { restaurant: string } & (
  { kind: "price"; dish: string; current: number } |
  { kind: "availability"; dish: string; current: boolean } |
  { kind: "visibility"; current: boolean }
);

function serviceChange(locale: Locale, target: ServiceTarget, form: FormData) {
  const restaurant = { target_restaurant: target.restaurant };
  if (target.kind === "price") {
    const value = parseEuroPrice(getText(form, "price"), locale);
    if (value === null) return { problem: "invalidPrice", field: "price" } as const;
    return {
      rpc: "update_dish_price", field: "price_cents", value,
      args: { ...restaurant, target_dish: target.dish, expected_price_cents: target.current, new_price_cents: value },
    } as const;
  }
  if (target.kind === "availability") {
    const value = !target.current;
    return {
      rpc: "update_dish_availability", field: "is_available", value,
      args: { ...restaurant, target_dish: target.dish, expected_available: target.current, new_available: value },
    } as const;
  }
  const option = getText(form, "soldOutVisibility");
  if (option !== "show" && option !== "hide") return { problem: "invalidVisibility" } as const;
  const value = option === "show";
  return {
    rpc: "update_sold_out_visibility", field: "show_sold_out", value,
    args: { ...restaurant, expected_show_sold_out: target.current, new_show_sold_out: value },
  } as const;
}

export async function updateService(
  locale: string, target: ServiceTarget, _state: FormState, form: FormData,
): Promise<FormState> {
  if (!isLocale(locale) || !uuidPattern.test(target.restaurant) ||
    ("dish" in target && !uuidPattern.test(target.dish))) return { problem: "denied" };

  const change = serviceChange(locale, target, form);
  if (change.problem) return change;
  const session = await connect();
  if (session.problem) return { problem: session.problem };
  let updated = false;
  try {
    const { data, error } = await session.client.rpc(change.rpc, change.args);
    if (error?.code === "42501") return { problem: "denied" };
    if (error?.code === "40001") return { problem: "staleService" };
    updated = !error && data === true;
  } catch {
    // Verify the actual state before offering a retry after an interrupted request.
  }

  if (!updated) {
    try {
      const query = "dish" in target
        ? session.client.from("dishes").select(change.field).eq("restaurant_id", target.restaurant)
          .eq("id", target.dish).is("archived_at", null)
        : session.client.from("restaurants").select(change.field).eq("owner_id", session.user.id)
          .eq("id", target.restaurant);
      const { data, error } = await query.maybeSingle<Record<string, number | boolean>>();
      updated = !error && data?.[change.field] === change.value;
    } catch {
      // The outcome remains unknown if the read also failed.
    }
  }
  if (!updated) return { problem: "unknownService" };
  revalidateMenu(locale, target.restaurant);
  return { updated: true };
}

function validCatalogueTarget(target: CatalogueTarget) {
  return uuidPattern.test(target.restaurant) && Number.isSafeInteger(target.revision) && target.revision >= 0 &&
    (target.kind !== "dish" || uuidPattern.test(target.category)) &&
    (target.itemId === null ? target.requestId !== null && uuidPattern.test(target.requestId) : uuidPattern.test(target.itemId));
}

function catalogueProblem(code?: string): FormState {
  return { problem: code === "40001" ? "stale" : code === "42501" ? "denied" : "unknownSave" };
}

export async function saveCatalogue(
  locale: string, target: CatalogueTarget, _state: FormState, form: FormData,
): Promise<FormState> {
  if (!isLocale(locale) || !validCatalogueTarget(target)) return { problem: "denied" };
  const name = getText(form, target.kind);
  if (!validName(name)) return { problem: "invalidName", field: target.kind };
  const description = getText(form, "description");
  if (target.kind !== "category" && ([...description].length > 4000 || (target.kind === "formula" && !description))) {
    return { problem: target.kind === "formula" ? "invalidComposition" : "invalidDescription", field: "description" };
  }
  const needsPrice = target.kind === "formula" || (target.kind === "dish" && !target.itemId);
  const price = needsPrice ? parseEuroPrice(getText(form, "price"), locale) : null;
  if (needsPrice && price === null) return { problem: "invalidPrice", field: "price" };

  const session = await connect();
  if (session.problem) return { problem: session.problem };
  const context = {
    target_restaurant: target.restaurant, expected_revision: target.revision, request_id: target.requestId,
  };
  try {
    const rpc = {
      category: "save_catalogue_category", dish: "save_catalogue_dish", formula: "save_set_menu",
    }[target.kind];
    const fields = target.kind === "dish" ? {
      target_category: target.category, target_dish: target.itemId, dish_name: name,
      dish_description: description, dish_price_cents: price,
      vegetarian: getText(form, "vegetarian") === "on", vegan: getText(form, "vegan") === "on",
    } : target.kind === "formula" ? {
      target_set_menu: target.itemId, set_menu_name: name, set_menu_description: description, set_menu_price_cents: price,
    } : { target_category: target.itemId, category_name: name };
    const { data, error } = await session.client.rpc(rpc, { ...context, ...fields });
    if (error || data !== (target.itemId ?? target.requestId)) return catalogueProblem(error?.code);
  } catch {
    return { problem: "unknownSave" };
  }
  revalidateMenu(locale, target.restaurant);
  revalidatePath(`/${locale}${catalogueItemPath(target)}`);
  return { updated: true };
}

export async function archiveCatalogue(locale: string, target: CatalogueTarget): Promise<FormState> {
  if (!isLocale(locale) || !target.itemId || !validCatalogueTarget(target)) return { problem: "denied" };
  const session = await connect();
  if (session.problem) return { problem: session.problem };
  try {
    const context = { target_restaurant: target.restaurant, expected_revision: target.revision };
    const { data, error } = target.kind === "formula"
      ? await session.client.rpc("archive_set_menu", { ...context, target_set_menu: target.itemId })
      : await session.client.rpc("archive_catalogue_item", {
        ...context, target_category: target.kind === "dish" ? target.category : target.itemId,
        target_dish: target.kind === "dish" ? target.itemId : null,
      });
    if (error || data !== target.itemId) return catalogueProblem(error?.code);
  } catch {
    return { problem: "unknownSave" };
  }
  revalidateMenu(locale, target.restaurant);
  revalidatePath(`/${locale}${catalogueItemPath(target)}`);
  redirect(`/${locale}/manage/${target.restaurant}/catalogue?archived=1`);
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
