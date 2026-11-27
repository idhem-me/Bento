import { menuPhotoBucket, type DraftMenuPhotos } from "@/lib/menu-photos";
import { slugPattern, uuidPattern } from "@/lib/menu-values";
import { getPhotoStorageClient } from "@/lib/photo-storage";
import { createSupabasePublicClient, createSupabaseServerClient, getSupabaseUser } from "@/lib/supabase";

const headers = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };

async function canReadDraftPhoto(restaurantId: string, photoId: string) {
  const client = await createSupabaseServerClient();
  if (!await getSupabaseUser(client)) return false;
  const { data, error } = await client.rpc("read_draft_photos", { target_restaurant: restaurantId });
  if (error?.code === "42501") return false;
  if (error || !data) throw new Error("Unable to authorize draft photo");
  const photos = data as DraftMenuPhotos;
  return photos.restaurant?.id === photoId || Object.values(photos.dishes).some(({ id }) => id === photoId);
}

async function canReadPublicPhoto(slug: string, photoId: string) {
  const { data, error } = await createSupabasePublicClient().rpc("can_read_public_photo", {
    target_slug: slug, target_photo: photoId,
  });
  if (error) throw new Error("Unable to authorize public photo");
  return data === true;
}

export async function GET(_request: Request, { params }: {
  params: Promise<{ scope: string; identifier: string; photoId: string }>;
}) {
  const { scope, identifier, photoId } = await params;
  if (!uuidPattern.test(photoId)) return new Response(null, { status: 404, headers });

  const id = photoId.toLowerCase();
  try {
    const allowed = scope === "public" && slugPattern.test(identifier) ? await canReadPublicPhoto(identifier, id) :
      scope === "draft" && uuidPattern.test(identifier) ? await canReadDraftPhoto(identifier, id) : false;
    if (!allowed) return new Response(null, { status: 404, headers });

    const { data, error } = await getPhotoStorageClient().storage.from(menuPhotoBucket).download(`${id}.webp`);
    if (error || !data) throw new Error("Unable to read menu photo");
    return new Response(data, { headers: { ...headers, "Content-Type": "image/webp" } });
  } catch {
    return new Response(null, { status: 503, headers });
  }
}
