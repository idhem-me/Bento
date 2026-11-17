import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";

const origin = "http://127.0.0.1:55321";
const key = process.env.BENTO_LOCAL_SUPABASE_PUBLISHABLE_KEY;

async function request(route, { method = "GET", token, body, statuses = [200], errorCode } = {}) {
  const headers = { apikey: key, "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (route.startsWith("/rest/v1/") && !route.includes("/rpc/") && method !== "GET") {
    headers.Prefer = "return=representation";
  }

  const response = await fetch(`${origin}${route}`, {
    method,
    headers,
    body: JSON.stringify(body),
    redirect: "error",
    signal: AbortSignal.timeout(10_000),
  }).catch((cause) => {
    throw new Error(`Supabase local inaccessible à ${origin}`, { cause });
  });
  assert.ok(statuses.includes(response.status), `${method} ${route.split("?")[0]}: HTTP ${response.status}, attendu ${statuses.join(" ou ")}`);
  if (errorCode) {
    const error = await response.json();
    assert.equal(error.code, errorCode);
  }
  if (!response.ok || response.status === 204) return null;
  return response.json();
}

async function createOwner() {
  const credentials = {
    email: `bento-${randomUUID()}@example.com`,
    password: randomUUID(),
  };
  await request("/auth/v1/signup", { method: "POST", body: credentials, statuses: [200, 201] });
  const session = await request("/auth/v1/token?grant_type=password", { method: "POST", body: credentials });
  assert.ok(typeof session.access_token === "string" && session.access_token, "JWT de session attendu");
  assert.ok(typeof session.user?.id === "string" && session.user.id, "Identité Auth attendue");
  return { token: session.access_token, id: session.user.id };
}

async function insert(table, token, body) {
  const [row] = await request(`/rest/v1/${table}`, { method: "POST", token, body, statuses: [201] });
  return row;
}

function publish(restaurant, revision, token, failure) {
  return request("/rest/v1/rpc/publish_menu", {
    method: "POST",
    token,
    body: { target_restaurant: restaurant, expected_revision: revision },
    ...failure,
  });
}

function readMenu(slug) {
  return request("/rest/v1/rpc/read_published_menu", {
    method: "POST",
    body: { target_slug: slug },
    statuses: [200, 204],
  });
}

function serviceRpc(name, body, token, failure) {
  return request(`/rest/v1/rpc/${name}`, { method: "POST", token, body, ...failure });
}

test("Auth et PostgREST cloisonnent le brouillon et exposent la version publiée", async () => {
  if (!key?.startsWith("sb_publishable_")) {
    throw new Error("Renseigner BENTO_LOCAL_SUPABASE_PUBLISHABLE_KEY avec la clé Publishable de la pile locale.");
  }

  const ownerA = await createOwner();
  const ownerB = await createOwner();
  const slug = `recette-${randomUUID()}`;
  const restaurant = await insert("restaurants", ownerA.token, { slug, name: "Table de recette" });
  const otherRestaurant = await insert("restaurants", ownerB.token, {
    slug: `recette-${randomUUID()}`,
    name: "Autre table",
  });
  assert.equal(restaurant.owner_id, ownerA.id);
  assert.equal(otherRestaurant.owner_id, ownerB.id);

  const firstDish = {
    target_restaurant: restaurant.id,
    target_category: null,
    target_dish: null,
    restaurant_name: restaurant.name,
    category_name: "Plats",
    dish_name: "Soupe",
    dish_description: "",
    dish_price_cents: 650,
    new_slug: null,
    expected_revision: restaurant.draft_revision,
  };
  await request("/rest/v1/rpc/save_first_dish", {
    method: "POST", token: ownerB.token, body: firstDish, statuses: [403], errorCode: "42501",
  });
  assert.equal(await request("/rest/v1/rpc/save_first_dish", {
    method: "POST", token: ownerA.token, body: firstDish,
  }), restaurant.id);
  const [dish] = await request(`/rest/v1/dishes?restaurant_id=eq.${restaurant.id}`, {
    token: ownerA.token,
  });
  const restaurantRoute = `/rest/v1/restaurants?id=eq.${restaurant.id}`;
  const dishRoute = `/rest/v1/dishes?id=eq.${dish.id}`;
  const restaurantTarget = { target_restaurant: restaurant.id };
  const dishTarget = { ...restaurantTarget, target_dish: dish.id };
  const readLiveIds = (token, failure) => serviceRpc("read_live_dish_ids", restaurantTarget, token, failure);

  assert.equal(await readMenu(slug), null);
  assert.deepEqual(await readLiveIds(ownerA.token), []);
  await request("/rest/v1/restaurants?select=id", { statuses: [401, 403] });
  const ownedByB = await request("/rest/v1/restaurants?select=id", { token: ownerB.token });
  assert.deepEqual(ownedByB, [{ id: otherRestaurant.id }]);
  assert.deepEqual(await request(dishRoute, { token: ownerB.token }), []);
  assert.deepEqual(
    await request(dishRoute, { method: "PATCH", token: ownerB.token, body: { price_cents: 100 } }),
    [],
  );
  await request(restaurantRoute, {
    method: "PATCH",
    token: ownerA.token,
    body: { owner_id: ownerB.id },
    statuses: [403],
  });

  const [draft] = await request(restaurantRoute, { token: ownerA.token });
  await publish(restaurant.id, draft.draft_revision, undefined, { statuses: [401, 403, 404] });
  await publish(restaurant.id, draft.draft_revision, ownerB.token, { statuses: [403], errorCode: "42501" });
  assert.equal(await readMenu(slug), null);

  const results = await Promise.all([
    publish(restaurant.id, draft.draft_revision, ownerA.token),
    publish(restaurant.id, draft.draft_revision, ownerA.token),
  ]);
  assert.deepEqual(results, [draft.draft_revision, draft.draft_revision]);
  const first = await readMenu(slug);
  assert.deepEqual(Object.keys(first).sort(), ["categories", "name", "published_at", "slug"]);
  assert.equal(first.categories[0].dishes[0].price_cents, 650);

  await request(dishRoute, {
    method: "PATCH",
    token: ownerA.token,
    body: { name: "Soupe du jour", price_cents: 700 },
  });
  await publish(restaurant.id, draft.draft_revision, ownerA.token, { statuses: [500], errorCode: "40001" });
  const current = await readMenu(slug);
  assert.equal(current.categories[0].dishes[0].name, "Soupe");
  assert.equal(current.categories[0].dishes[0].price_cents, 700);
  const [updatedDraft] = await request(restaurantRoute, { token: ownerA.token });
  await publish(restaurant.id, updatedDraft.draft_revision, ownerA.token);
  const updated = await readMenu(slug);
  assert.equal(updated.categories[0].dishes[0].name, "Soupe du jour");
  assert.equal(updated.categories[0].dishes[0].price_cents, 700);

  const authDenied = { statuses: [403], errorCode: "42501" };
  const publicDenied = { statuses: [401, 403, 404] };
  const newPrices = { ...dishTarget, expected_price_cents: 700, new_price_cents: 750 };
  const soldOut = { ...dishTarget, expected_available: true, new_available: false };
  const hide = { ...restaurantTarget, expected_show_sold_out: true, new_show_sold_out: false };
  for (const [token, denied] of [[ownerB.token, authDenied], [undefined, publicDenied]]) {
    await readLiveIds(token, denied);
    await serviceRpc("update_dish_price", newPrices, token, denied);
    await serviceRpc("update_dish_availability", soldOut, token, denied);
    await serviceRpc("update_sold_out_visibility", hide, token, denied);
  }
  assert.deepEqual(await readLiveIds(ownerA.token), [dish.id]);

  const priceChanges = await Promise.all([
    serviceRpc("update_dish_price", newPrices, ownerA.token, { statuses: [200, 500] }),
    serviceRpc("update_dish_price", { ...newPrices, new_price_cents: 800 }, ownerA.token, { statuses: [200, 500] }),
  ]);
  assert.deepEqual(priceChanges.filter(Boolean), [true]);
  const winningPrice = priceChanges[0] ? 750 : 800;
  const repeatedPrice = { ...newPrices, new_price_cents: winningPrice };
  assert.equal(await serviceRpc("update_dish_price", repeatedPrice, ownerA.token), true);
  await serviceRpc("update_dish_price", { ...newPrices, new_price_cents: 850 }, ownerA.token,
    { statuses: [500], errorCode: "40001" });

  assert.equal(await serviceRpc("update_dish_availability", soldOut, ownerA.token), true);
  const stillVisible = await readMenu(slug);
  assert.equal(stillVisible.categories[0].dishes[0].is_available, false);
  assert.equal(stillVisible.categories[0].dishes[0].price_cents, winningPrice);
  assert.equal(await serviceRpc("update_sold_out_visibility", hide, ownerA.token), true);
  const hidden = await readMenu(slug);
  assert.equal(hidden.name, "Table de recette");
  assert.deepEqual(hidden.categories, []);
  assert.deepEqual(await readLiveIds(ownerA.token), [dish.id]);

  const newDish = await insert("dishes", ownerA.token, {
    restaurant_id: restaurant.id, category_id: dish.category_id, name: "Plat inédit", price_cents: 625,
  });
  assert.equal(await serviceRpc("update_dish_availability", { ...soldOut, target_dish: newDish.id }, ownerA.token), true);
  assert.deepEqual(await readLiveIds(ownerA.token), [dish.id]);
  assert.deepEqual(await readMenu(slug), hidden);

  const editor = {
    ...firstDish,
    target_category: dish.category_id,
    target_dish: dish.id,
    dish_name: "Soupe éditée",
    dish_price_cents: 700,
    expected_price_cents: 700,
  };
  const [beforeEdit] = await request(restaurantRoute, { token: ownerA.token });
  editor.expected_revision = beforeEdit.draft_revision;
  await serviceRpc("save_first_dish_checked", { ...editor, dish_price_cents: 900 }, ownerA.token,
    { statuses: [500], errorCode: "40001" });
  assert.equal(await serviceRpc("save_first_dish_checked", editor, ownerA.token), restaurant.id);
  const [afterEdit] = await request(restaurantRoute, { token: ownerA.token });
  await publish(restaurant.id, afterEdit.draft_revision, ownerA.token);
  assert.deepEqual((await readMenu(slug)).categories, []);
  assert.equal(await serviceRpc("update_dish_availability", {
    ...dishTarget, expected_available: false, new_available: true,
  }, ownerA.token), true);
  const restored = await readMenu(slug);
  assert.equal(restored.categories[0].dishes.length, 1);
  assert.equal(restored.categories[0].dishes[0].name, "Soupe éditée");
  assert.equal(restored.categories[0].dishes[0].is_available, true);
  assert.equal(restored.categories[0].dishes[0].price_cents, winningPrice);
});
