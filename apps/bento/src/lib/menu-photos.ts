import type { SupabaseClient } from "@supabase/supabase-js";

export type MenuPhoto = {
  id: string;
  width: number;
  height: number;
  alt_fr: string | null;
  alt_en: string | null;
};

export type DraftMenuPhotos = { restaurant: MenuPhoto | null; dishes: Record<string, MenuPhoto> };

export const menuPhotoBucket = "menu-photos";
export const maxMenuPhotoBytes = 5 * 1024 * 1024;

export function draftPhotoUrl(restaurantId: string, photoId: string) {
  return `/api/menu-photos/draft/${restaurantId}/${photoId}`;
}

export function publishedPhotoUrl(slug: string, photoId: string) {
  return `/api/menu-photos/public/${encodeURIComponent(slug)}/${photoId}`;
}

export async function readDraftPhotos(client: SupabaseClient, restaurantId: string): Promise<DraftMenuPhotos> {
  const { data, error } = await client.rpc("read_draft_photos", { target_restaurant: restaurantId });
  if (error || !data) throw new Error("Unable to read draft photos");
  return data as DraftMenuPhotos;
}
