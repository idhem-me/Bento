import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseConfig } from "./supabase";

export type Restaurant = {
  id: string;
  slug: string;
  name: string;
  draft_revision: number;
  published_revision: number | null;
  show_sold_out: boolean;
};

type Dish = { id: string; name: string; description: string; price_cents: number; is_available: boolean };
type Category = { id: string; name: string; dishes: Dish[] };
export type MenuContent = { name: string; categories: Category[] };

export async function readDraft(client: SupabaseClient, owner: string, restaurantId: string) {
  const restaurantResult = await client.from("restaurants")
    .select("id,slug,name,draft_revision,published_revision,show_sold_out")
    .eq("owner_id", owner).eq("id", restaurantId).maybeSingle<Restaurant>();
  if (restaurantResult.error) throw new Error("Unable to read draft");
  const restaurant = restaurantResult.data;
  if (!restaurant) return null;

  const [categories, dishes] = await Promise.all([
    client.from("categories").select("id,name").eq("restaurant_id", restaurantId)
      .is("archived_at", null).order("position").order("id").returns<{ id: string; name: string }[]>(),
    client.from("dishes").select("id,category_id,name,description,price_cents,is_available").eq("restaurant_id", restaurantId)
      .is("archived_at", null).order("position").order("id").returns<(Dish & { category_id: string })[]>(),
  ]);
  if (categories.error || dishes.error) throw new Error("Unable to read catalogue");

  const { data: current, error } = await client.from("restaurants").select("draft_revision")
    .eq("owner_id", owner).eq("id", restaurantId).maybeSingle<{ draft_revision: number }>();
  if (error || !current || current.draft_revision !== restaurant.draft_revision) {
    throw new Error("Draft changed during preview");
  }

  return {
    restaurant,
    categories: categories.data.map((category) => ({
      ...category,
      dishes: dishes.data.filter((dish) => dish.category_id === category.id),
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

export async function readPublishedMenu(slug: string): Promise<MenuContent | null> {
  const config = getSupabaseConfig();
  if (!config) throw new Error("Supabase not configured");
  const client = createClient(config.url, config.publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) },
  });
  const { data, error } = await client.rpc("read_published_menu", { target_slug: slug });
  if (error) throw new Error("Unable to read published menu");
  return data as MenuContent | null;
}
