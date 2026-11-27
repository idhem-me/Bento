import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createSupabasePublicClient } from "./supabase";
import type { Locale } from "./locale";
import type { MenuTranslations } from "./menu-translation";
import type { PracticalInfo } from "./practical-info";
import { readDraftPhotos, type MenuPhoto } from "./menu-photos";

export type Restaurant = {
  id: string;
  slug: string;
  name: string;
  draft_revision: number;
  published_revision: number | null;
  show_sold_out: boolean;
  practical_info: PracticalInfo;
};

type Dish = {
  id: string; name: string; description: string; price_cents: number; is_available: boolean;
  is_vegetarian: boolean; is_vegan: boolean;
  photo?: MenuPhoto | null;
};
type Category = { id: string; name: string; dishes: Dish[] };
type SetMenu = { id: string; name: string; description: string; price_cents: number };
export type MenuContent = {
  name: string; categories: Category[]; set_menus: SetMenu[]; translations?: MenuTranslations;
  practical_info?: PracticalInfo;
  photo?: MenuPhoto | null;
};

export async function readDraft(client: SupabaseClient, owner: string, restaurantId: string, withPhotos = false) {
  const restaurantResult = await client.from("restaurants")
    .select("id,slug,name,draft_revision,published_revision,show_sold_out,practical_info")
    .eq("owner_id", owner).eq("id", restaurantId).maybeSingle<Restaurant>();
  if (restaurantResult.error) throw new Error("Unable to read draft");
  const restaurant = restaurantResult.data;
  if (!restaurant) return null;

  const [categories, dishes, setMenus, photos] = await Promise.all([
    client.from("categories").select("id,name").eq("restaurant_id", restaurantId)
      .is("archived_at", null).order("position").order("id").returns<{ id: string; name: string }[]>(),
    client.from("dishes").select("id,category_id,name,description,price_cents,is_available,is_vegetarian,is_vegan")
      .eq("restaurant_id", restaurantId)
      .is("archived_at", null).order("position").order("id").returns<(Dish & { category_id: string })[]>(),
    client.from("set_menus").select("id,name,description,price_cents").eq("restaurant_id", restaurantId)
      .is("archived_at", null).order("position").order("id").returns<SetMenu[]>(),
    withPhotos ? readDraftPhotos(client, restaurantId) : null,
  ]);
  if (categories.error || dishes.error || setMenus.error) throw new Error("Unable to read catalogue");

  const { data: current, error } = await client.from("restaurants").select("draft_revision")
    .eq("owner_id", owner).eq("id", restaurantId).maybeSingle<{ draft_revision: number }>();
  if (error || !current || current.draft_revision !== restaurant.draft_revision) {
    throw new Error("Draft changed during preview");
  }

  return {
    restaurant,
    photo: photos?.restaurant ?? null,
    set_menus: setMenus.data,
    categories: categories.data.map((category) => ({
      ...category,
      dishes: dishes.data.filter((dish) => dish.category_id === category.id)
        .map((dish) => ({ ...dish, photo: photos?.dishes[dish.id] ?? null })),
    })),
  };
}

export async function readLiveDishIds(client: SupabaseClient, restaurantId: string): Promise<string[]> {
  const { data, error } = await client.rpc("read_live_dish_ids", { target_restaurant: restaurantId });
  if (error || !Array.isArray(data) || !data.every((id) => typeof id === "string")) {
    throw new Error("Unable to read the active menu");
  }
  return data;
}

export async function readPublishedMenu(slug: string, locale: Locale): Promise<MenuContent | null> {
  const client = createSupabasePublicClient();
  const { data, error } = await client.rpc(locale === "en" ? "read_published_menu_en" : "read_published_menu", {
    target_slug: slug,
  });
  if (error) throw new Error("Unable to read published menu");
  return data as MenuContent | null;
}
