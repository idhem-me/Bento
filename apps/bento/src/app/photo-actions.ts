"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { isLocale } from "@/lib/locale";
import { maxMenuPhotoBytes, menuPhotoBucket } from "@/lib/menu-photos";
import { uuidPattern } from "@/lib/menu-values";
import { MenuPhotoInputError, getPhotoStorageClient, processMenuPhoto } from "@/lib/photo-storage";
import { photoAltLimit, type PhotoState, type PhotoTarget } from "@/lib/photo-editor";
import { createSupabaseServerClient, getSupabaseUser } from "@/lib/supabase";

function altText(value: FormDataEntryValue | null): string | null | false {
  if (value === null) return null;
  if (typeof value !== "string") return false;
  const normalized = value.trim();
  if (normalized.length > 2 * photoAltLimit || [...normalized].length > photoAltLimit || /\p{Cc}/u.test(normalized)) return false;
  return normalized || null;
}

export async function savePhoto(locale: string, target: PhotoTarget, currentPhotoId: string | null,
  _previous: PhotoState, form: FormData): Promise<PhotoState> {
  if (!isLocale(locale) || !uuidPattern.test(target.restaurantId) ||
    (target.dishId !== null && !uuidPattern.test(target.dishId)) ||
    (currentPhotoId !== null && !uuidPattern.test(currentPhotoId)) ||
    !Number.isSafeInteger(target.revision) || target.revision < 0) return { problem: "denied" };

  const intent = form.get("intent");
  if (intent !== "save" && intent !== "describe" && intent !== "remove") return { problem: "denied" };
  const entry = form.get("photo");
  if (intent === "save" && !(entry instanceof File)) return { problem: "file" };
  const file = intent === "save" && entry instanceof File ? entry : null;
  const action = intent === "save" ? "upload" : intent;
  if (action !== "upload" && !currentPhotoId) return { problem: "file" };
  if (file && file.size > maxMenuPhotoBytes) return { problem: "size" };

  const frenchAlt = intent === "remove" ? null : altText(form.get("alt_fr"));
  const englishAlt = intent === "remove" ? null : altText(form.get("alt_en"));
  if (frenchAlt === false) return { problem: "alt_fr" };
  if (englishAlt === false) return { problem: "alt_en" };

  let awaitingMutation = false;
  try {
    const client = await createSupabaseServerClient({ requireWritableCookies: true });
    const user = await getSupabaseUser(client);
    if (!user) return { problem: "signIn" };
    const { data: restaurant, error: restaurantError } = await client.from("restaurants").select("draft_revision")
      .eq("id", target.restaurantId).eq("owner_id", user.id).maybeSingle<{ draft_revision: number }>();
    if (restaurantError) return { problem: "offline" };
    if (!restaurant) return { problem: "denied" };
    if (restaurant.draft_revision !== target.revision) return { problem: "stale" };

    if (target.dishId) {
      const { data: dish, error: dishError } = await client.from("dishes").select("id")
        .eq("id", target.dishId).eq("restaurant_id", target.restaurantId).is("archived_at", null).maybeSingle();
      if (dishError) return { problem: "offline" };
      if (!dish) return { problem: "denied" };
    }

    const admin = getPhotoStorageClient();
    let photoId = currentPhotoId;
    let width: number | null = null;
    let height: number | null = null;
    if (file) {
      const processed = await processMenuPhoto(file);
      photoId = randomUUID();
      const { error } = await admin.storage.from(menuPhotoBucket).upload(`${photoId}.webp`, processed.data, {
        contentType: "image/webp", cacheControl: "0", upsert: false,
      });
      if (error) return { problem: "offline" };
      ({ width, height } = processed);
    }

    awaitingMutation = true;
    const { data: revision, error } = await admin.rpc("set_menu_photo", {
      owner_user: user.id, target_restaurant: target.restaurantId, target_dish: target.dishId,
      expected_revision: target.revision, photo_action: action, target_photo: photoId,
      photo_width: width, photo_height: height, alt_fr: frenchAlt, alt_en: englishAlt,
    });
    if (error?.code === "40001") return { problem: "stale" };
    if (error?.code === "42501") return { problem: "denied" };
    if (error || typeof revision !== "number" || !Number.isSafeInteger(revision) || revision < target.revision) {
      return { problem: "unknown" };
    }
  } catch (error) {
    if (error instanceof MenuPhotoInputError) return { problem: "file" };
    return { problem: awaitingMutation ? "unknown" : "offline" };
  }

  revalidatePath(target.href);
  revalidatePath(`/${locale}/manage/${target.restaurantId}/preview`);
  return { saved: intent === "remove" ? "remove" : "photo" };
}
