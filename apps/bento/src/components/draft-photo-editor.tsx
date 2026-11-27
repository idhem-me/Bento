import { savePhoto } from "@/app/photo-actions";
import { PhotoForm } from "@/components/photo-form";
import type { Locale } from "@/lib/locale";
import { readDraftPhotos, type MenuPhoto } from "@/lib/menu-photos";
import { photoCopy, type PhotoTarget } from "@/lib/photo-editor";
import { createSupabaseServerClient } from "@/lib/supabase";

export async function DraftPhotoEditor({ locale, target, signIn }: {
  locale: Locale; target: PhotoTarget; signIn: string;
}) {
  const copy = photoCopy[locale];
  let photo: MenuPhoto | null;
  try {
    const client = await createSupabaseServerClient();
    const photos = await readDraftPhotos(client, target.restaurantId);
    photo = target.dishId ? photos.dishes[target.dishId] ?? null : photos.restaurant;
  } catch {
    return <section className="surface stack">
      <h2>{target.dishId ? copy.dish : copy.restaurant}</h2>
      <p className="notice">{copy.unavailable}</p>
    </section>;
  }

  return <PhotoForm action={savePhoto.bind(null, locale, target, photo?.id ?? null)} locale={locale}
    restaurantId={target.restaurantId} dishId={target.dishId} photo={photo} href={target.href} signIn={signIn} />;
}
