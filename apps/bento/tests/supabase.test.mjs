import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { createClient } from "@supabase/supabase-js";
import sharp from "sharp";
import { createAzureTranslator } from "../scripts/azure-translator.mjs";
import { processTranslationJob } from "../scripts/translation-worker.mjs";

const origin = "http://127.0.0.1:55321";
const key = process.env.BENTO_LOCAL_SUPABASE_PUBLISHABLE_KEY;
const secret = process.env.BENTO_LOCAL_SUPABASE_SECRET_KEY;

async function request(route, { method = "GET", token, body, statuses = [200], errorCode, apiKey = key } = {}) {
  const headers = { apikey: apiKey, "Content-Type": "application/json" };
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
  assert.ok(secret?.startsWith("sb_secret_"), "Clé privée Supabase locale requise pour les comptes de recette");
  const credentials = {
    email: `bento-${randomUUID()}@example.com`,
    password: randomUUID(),
  };
  await request("/auth/v1/admin/users", {
    method: "POST", apiKey: secret, body: { ...credentials, email_confirm: true }, statuses: [200, 201],
  });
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

test("la file Azure simulée limite la traduction au restaurant de recette et préserve les corrections", async () => {
  const owner = await createOwner();
  const other = await createOwner();
  async function recipe(token) {
    const slug = `azure-recette-${randomUUID()}`;
    const restaurant = await insert("restaurants", token, { slug, name: "Table fictive" });
    const category = await insert("categories", token, { restaurant_id: restaurant.id, name: "À partager" });
    const dish = await insert("dishes", token, {
      restaurant_id: restaurant.id, category_id: category.id, name: "Soupe de courge", price_cents: 650,
    });
    const [draft] = await request(`/rest/v1/restaurants?id=eq.${restaurant.id}&select=draft_revision`, { token });
    await publish(restaurant.id, draft.draft_revision, token);
    return { restaurant, category, dish };
  }
  const a = await recipe(owner.token);
  const b = await recipe(other.token);
  const rpc = (name, body) => request(`/rest/v1/rpc/${name}`, { method: "POST", apiKey: secret, body, statuses: [200, 204] });
  const readEnglish = ({ restaurant }) => serviceRpc("read_published_menu_en", { target_slug: restaurant.slug });
  const readTexts = ({ restaurant }, token) => serviceRpc("read_menu_translations", { target_restaurant: restaurant.id }, token);
  const simulate = (fetch) => createAzureTranslator({ key: "not-a-provider-key", region: "westeurope", fetch });
  const response = (text) => Response.json([{ translations: [{ text, to: "en" }] }]);

  await serviceRpc("claim_menu_translation_for_restaurant", { target_restaurant: a.restaurant.id }, owner.token,
    { statuses: [403, 404] });
  assert.equal(await processTranslationJob({ rpc, restaurantId: a.restaurant.id, translate: simulate((_url, init) => {
    assert.deepEqual(JSON.parse(init.body), [{ Text: "À partager" }]);
    return response("To share");
  }) }), "processed");
  assert.equal((await readEnglish(a)).translations[`category:${a.category.id}:name`].english, "To share");
  assert.deepEqual((await readEnglish(b)).translations, {});

  await processTranslationJob({ rpc, restaurantId: a.restaurant.id, translate: simulate(async (_url, init) => {
    assert.deepEqual(JSON.parse(init.body), [{ Text: "Soupe de courge" }]);
    const current = (await readTexts(a, owner.token)).find(({ item_id }) => item_id === a.dish.id);
    await serviceRpc("update_menu_translation", {
      target_restaurant: a.restaurant.id, target_text: current.id, expected_revision: current.revision,
      action: "save", english_text: "Squash soup, house wording",
    }, owner.token, { statuses: [200, 204] });
    return response("Automatic squash soup");
  }) });
  assert.equal((await readEnglish(a)).translations[`dish:${a.dish.id}:name`].english, "Squash soup, house wording");
  assert.equal(await processTranslationJob({ rpc, restaurantId: a.restaurant.id, translate: simulate(() => assert.fail()) }), "empty");

  const quotaResponse = simulate(() => Response.json({ error: { code: 403001 } }, { status: 403 }));
  assert.equal(await processTranslationJob({ rpc, restaurantId: b.restaurant.id, translate: quotaResponse }), "paused");
  assert.equal((await readTexts(b, other.token)).find(({ item_id }) => item_id === b.category.id).status, "quota");
  const publishedWhilePaused = await readEnglish(b);
  assert.equal(publishedWhilePaused.categories[0].dishes[0].name, "Soupe de courge");
  assert.deepEqual(publishedWhilePaused.translations, {});
});

test("le bucket photo reste privé et la carte publique n'autorise que l'image de la version active", async () => {
  assert.ok(key?.startsWith("sb_publishable_"), "Clé publique Supabase locale requise");
  const [owner, other] = await Promise.all([createOwner(), createOwner()]);
  const slug = `photos-${randomUUID()}`;
  const restaurant = await insert("restaurants", owner.token, { slug, name: "Table de recette photo" });
  const category = await insert("categories", owner.token, { restaurant_id: restaurant.id, name: "Plats" });
  const dish = await insert("dishes", owner.token, {
    restaurant_id: restaurant.id, category_id: category.id, name: "Velouté", price_cents: 650,
  });
  const [initial] = await request(`/rest/v1/restaurants?id=eq.${restaurant.id}&select=draft_revision`, { token: owner.token });
  const initialRevision = initial.draft_revision;
  const storage = createClient(origin, secret, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: (input, init) => fetch(input, { ...init, redirect: "error", signal: AbortSignal.timeout(10_000) }) },
  }).storage.from("menu-photos");
  const file = await sharp({ create: { width: 80, height: 60, channels: 3, background: "#215879" } }).webp().toBuffer();
  const id = randomUUID();
  const path = `${id}.webp`;
  const uploaded = await storage.upload(path, file, { contentType: "image/webp" });
  assert.ok(!uploaded.error, `Dépôt Storage de recette refusé (${uploaded.error?.name ?? "inconnu"})`);
  assert.ok((await storage.download(path)).data, "L'objet existe dans le bucket privé");

  const photo = { id, width: 80, height: 60, alt_fr: "Velouté dans un bol", alt_en: "Soup in a bowl" };
  const draft = (token, options) => serviceRpc("read_draft_photos", { target_restaurant: restaurant.id }, token, options);
  const visible = () => serviceRpc("can_read_public_photo", { target_slug: slug, target_photo: id });
  const mutation = (revision, action) => ({
    owner_user: owner.id, target_restaurant: restaurant.id, target_dish: dish.id,
    expected_revision: revision, photo_action: action, target_photo: id,
    photo_width: photo.width, photo_height: photo.height, alt_fr: photo.alt_fr, alt_en: photo.alt_en,
  });
  const mutate = (body, options) => serviceRpc("set_menu_photo", body, undefined, { apiKey: secret, ...options });
  async function assertDirectStorageDenied() {
    for (const token of [undefined, other.token, owner.token]) {
      const headers = { apikey: key, ...(token && { Authorization: `Bearer ${token}` }) };
      for (const endpoint of ["authenticated", "public"]) {
        const result = await fetch(`${origin}/storage/v1/object/${endpoint}/menu-photos/${path}`, {
          headers, redirect: "error", signal: AbortSignal.timeout(10_000),
        });
        assert.ok([400, 401, 403, 404].includes(result.status), `Lecture Storage directe refusée, HTTP ${result.status}`);
        await result.body?.cancel();
      }
    }
  }

  await assertDirectStorageDenied();
  await draft(undefined, { statuses: [401, 403, 404] });
  await draft(other.token, { statuses: [403], errorCode: "42501" });
  await serviceRpc("set_menu_photo", mutation(initialRevision, "upload"), owner.token,
    { statuses: [403, 404] });
  await mutate({ ...mutation(initialRevision, "upload"), owner_user: other.id }, { statuses: [403], errorCode: "42501" });
  assert.equal(await visible(), false);
  const saved = await mutate(mutation(initialRevision, "upload"));
  assert.equal(saved, initialRevision + 1);
  assert.deepEqual(await draft(owner.token), { restaurant: null, dishes: { [dish.id]: photo } });
  assert.equal(await visible(), false);

  await publish(restaurant.id, saved, owner.token);
  assert.equal(await visible(), true);
  assert.deepEqual((await readMenu(slug)).categories[0].dishes[0].photo, photo);
  const english = await serviceRpc("read_published_menu_en", { target_slug: slug });
  assert.deepEqual(english.categories[0].dishes[0].photo, photo);
  await assertDirectStorageDenied();

  await mutate(mutation(initialRevision, "remove"), { statuses: [500], errorCode: "40001" });
  const removed = await mutate(mutation(saved, "remove"));
  assert.equal(await visible(), true);
  await publish(restaurant.id, removed, owner.token);
  assert.equal(await visible(), false);
  assert.equal((await readMenu(slug)).categories[0].dishes[0].photo, null);
  assert.ok((await storage.download(path)).data, "Le retrait de publication ne supprime pas physiquement l'objet");
});

test("Auth et PostgREST isolent les informations du brouillon jusqu'à leur publication FR/EN", async () => {
  assert.ok(key?.startsWith("sb_publishable_"), "Clé publique Supabase locale requise");
  const [owner, otherOwner] = await Promise.all([createOwner(), createOwner()]);
  const slug = `pratique-${randomUUID()}`;
  const restaurant = await insert("restaurants", owner.token, { slug, name: "Table de recette" });
  const category = await insert("categories", owner.token, { restaurant_id: restaurant.id, name: "Plats" });
  await insert("dishes", owner.token, {
    restaurant_id: restaurant.id, category_id: category.id, name: "Velouté", price_cents: 650,
  });
  const draftRoute = `/rest/v1/restaurants?id=eq.${restaurant.id}&select=draft_revision,practical_info`;
  const draft = (token) => request(draftRoute, { token });
  const readEnglish = () => serviceRpc("read_published_menu_en", { target_slug: slug });
  const save = (expected, info, token, failure) => serviceRpc("save_practical_info", {
    target_restaurant: restaurant.id, expected_revision: expected, practical_info: info,
  }, token, failure);
  const empty = { address: null, phone: null, website: null, timezone: null, days: [] };
  const info = {
    address: "12 rue du Parc", phone: "+33 1 23 45 67 89",
    website: "https://restaurant.example/visite", timezone: "Europe/Paris",
    days: [
      { day: 1, state: "closed", slots: [] },
      { day: 5, state: "open", slots: [{ start: "19:00", end: "01:00", overnight: true }] },
    ],
  };

  const [initial] = await draft(owner.token);
  await publish(restaurant.id, initial.draft_revision, owner.token);
  const published = await readMenu(slug);
  assert.deepEqual(published.practical_info, empty);
  assert.deepEqual(await draft(otherOwner.token), []);
  await request(draftRoute, { statuses: [401, 403] });
  await save(initial.draft_revision, info, otherOwner.token, { statuses: [403], errorCode: "42501" });
  await save(initial.draft_revision, info, undefined, { statuses: [401, 403, 404] });
  await save(initial.draft_revision, { ...info, website: "javascript:alert(1)" }, owner.token,
    { statuses: [400], errorCode: "22023" });

  const candidates = [info, { ...info, address: "18 avenue de la Gare" }];
  const edits = await Promise.allSettled(candidates.map((candidate) => save(initial.draft_revision, candidate, owner.token)));
  assert.equal(edits.filter(({ status }) => status === "fulfilled").length, 1);
  const committedIndex = edits.findIndex(({ status }) => status === "fulfilled");
  const savedRevision = edits[committedIndex].value;
  const committed = candidates[committedIndex];
  assert.equal(savedRevision, initial.draft_revision + 1);
  assert.deepEqual(await draft(owner.token), [{ draft_revision: savedRevision, practical_info: committed }]);
  assert.equal(await save(initial.draft_revision, committed, owner.token), savedRevision);
  await publish(restaurant.id, initial.draft_revision, owner.token, { statuses: [500], errorCode: "40001" });
  assert.deepEqual(await readMenu(slug), published);
  assert.deepEqual((await readEnglish()).practical_info, empty);

  await publish(restaurant.id, savedRevision, owner.token);
  assert.deepEqual((await readMenu(slug)).practical_info, committed);
  assert.deepEqual((await readEnglish()).practical_info, committed);
  const removed = await save(savedRevision, empty, owner.token);
  assert.deepEqual((await readEnglish()).practical_info, committed);
  await publish(restaurant.id, removed, owner.token);
  assert.deepEqual((await readMenu(slug)).practical_info, empty);
  assert.deepEqual((await readEnglish()).practical_info, empty);
});

test("Auth et PostgREST isolent les traductions de brouillon et appliquent les corrections à la publication active", async () => {
  assert.ok(key?.startsWith("sb_publishable_"), "Clé publique Supabase locale requise");
  const [owner, otherOwner] = await Promise.all([createOwner(), createOwner()]);
  const slug = `traductions-${randomUUID()}`;
  const restaurant = await insert("restaurants", owner.token, { slug, name: "Table de recette" });
  const category = await insert("categories", owner.token, { restaurant_id: restaurant.id, name: "Entrées" });
  const dish = await insert("dishes", owner.token, {
    restaurant_id: restaurant.id, category_id: category.id, name: "Velouté de courge", description: "Citrouille", price_cents: 650,
  });
  const readTexts = (token, failure) => serviceRpc("read_menu_translations", { target_restaurant: restaurant.id }, token, failure);
  const readEnglish = () => serviceRpc("read_published_menu_en", { target_slug: slug }, undefined, { statuses: [200, 204] });
  const latest = async () => {
    const [row] = await request(`/rest/v1/restaurants?id=eq.${restaurant.id}&select=draft_revision`, { token: owner.token });
    return row.draft_revision;
  };
  const findDraft = async (field) => {
    const draft = (await readTexts(owner.token)).find((row) => row.item_id === dish.id && row.field === field && row.is_draft);
    assert.ok(draft, `Champ de brouillon attendu (${field})`);
    return draft;
  };
  const correct = (text, english, token, failure) => serviceRpc("update_menu_translation", {
    target_restaurant: restaurant.id, target_text: text.id, expected_revision: text.revision,
    action: "save", english_text: english,
  }, token, { statuses: [200, 204], ...failure });
  const nameKey = `dish:${dish.id}:name`;
  const descriptionKey = `dish:${dish.id}:description`;

  await readTexts(undefined, { statuses: [401, 403, 404] });
  await readTexts(otherOwner.token, { statuses: [403], errorCode: "42501" });
  await serviceRpc("claim_menu_translation", {}, owner.token, { statuses: [403, 404] });
  assert.equal(await readEnglish(), null);
  await publish(restaurant.id, await latest(), owner.token);
  const french = await readMenu(slug);
  assert.equal(french.categories[0].dishes[0].name, "Velouté de courge");
  assert.equal(Object.hasOwn(french, "translations"), false);

  const firstName = await findDraft("name");
  assert.equal(firstName.is_published, true);
  await correct(firstName, "Another owner's change", otherOwner.token, { statuses: [403], errorCode: "42501" });
  await correct(firstName, "Anonymous change", undefined, { statuses: [401, 403, 404] });
  const attempts = await Promise.allSettled([
    correct(firstName, "Pumpkin velouté", owner.token),
    correct(firstName, "Creamy pumpkin soup", owner.token),
  ]);
  assert.equal(attempts.filter(({ status }) => status === "fulfilled").length, 1);
  const publishedName = (await readEnglish()).translations[nameKey];
  assert.ok(["Pumpkin velouté", "Creamy pumpkin soup"].includes(publishedName.english));
  assert.equal(publishedName.needs_review, false);
  await correct(firstName, "Stale change", owner.token, { statuses: [500], errorCode: "40001" });

  await serviceRpc("save_catalogue_dish", {
    target_restaurant: restaurant.id, target_category: category.id, target_dish: dish.id,
    expected_revision: await latest(), dish_name: "Velouté de courge et gingembre", dish_description: "Gingembre rôti",
    dish_price_cents: null, vegetarian: true, vegan: true, request_id: null,
  }, owner.token);
  const revisedName = await findDraft("name");
  assert.equal(revisedName.is_published, false);
  assert.equal(revisedName.status, "needs_review");
  await correct(await findDraft("description"), "Roasted ginger, draft only", owner.token);
  const beforePublish = await readEnglish();
  assert.equal(beforePublish.categories[0].dishes[0].description, "Citrouille");
  assert.notEqual(beforePublish.translations[descriptionKey]?.english, "Roasted ginger, draft only");
  assert.deepEqual(beforePublish.translations[nameKey], publishedName);

  await publish(restaurant.id, await latest(), owner.token);
  const afterPublish = await readEnglish();
  assert.deepEqual(afterPublish.translations[nameKey], { ...publishedName, needs_review: true });
  assert.deepEqual(afterPublish.translations[descriptionKey], { english: "Roasted ginger, draft only", needs_review: false });
  assert.equal(afterPublish.categories[0].dishes[0].is_vegan, true);
  await serviceRpc("update_menu_translation", {
    target_restaurant: restaurant.id, target_text: revisedName.id, expected_revision: revisedName.revision, action: "confirm",
  }, owner.token, { statuses: [200, 204] });
  assert.deepEqual((await readEnglish()).translations[nameKey], publishedName);
});

test("Auth et PostgREST gardent les formules privées jusqu'à publication", async () => {
  assert.ok(key?.startsWith("sb_publishable_"), "Clé publique Supabase locale requise");
  const [owner, otherOwner] = await Promise.all([createOwner(), createOwner()]);
  const slug = `formules-${randomUUID()}`;
  const restaurant = await insert("restaurants", owner.token, { slug, name: "Table de recette" });
  const category = await insert("categories", owner.token, { restaurant_id: restaurant.id, name: "Plats" });
  await insert("dishes", owner.token, {
    restaurant_id: restaurant.id, category_id: category.id, name: "Soupe", price_cents: 650,
  });
  const revision = async () => {
    const [row] = await request(`/rest/v1/restaurants?id=eq.${restaurant.id}&select=draft_revision`, { token: owner.token });
    return row.draft_revision;
  };
  const before = await revision();
  await publish(restaurant.id, before, owner.token);

  const id = randomUUID();
  const payload = {
    target_restaurant: restaurant.id, target_set_menu: null, expected_revision: before, request_id: id,
    set_menu_name: "Formule midi", set_menu_description: "Entrée + plat", set_menu_price_cents: 1900,
  };
  await serviceRpc("save_set_menu", payload, otherOwner.token, { statuses: [403], errorCode: "42501" });
  assert.equal(await serviceRpc("save_set_menu", payload, owner.token), id);
  assert.deepEqual(await request(`/rest/v1/set_menus?id=eq.${id}&select=id`, { token: otherOwner.token }), []);
  await request(`/rest/v1/set_menus?id=eq.${id}&select=id`, { statuses: [401, 403], errorCode: "42501" });
  assert.deepEqual((await readMenu(slug)).set_menus, []);
  const updated = await revision();
  const published = await Promise.all([publish(restaurant.id, updated, owner.token), publish(restaurant.id, updated, owner.token)]);
  assert.deepEqual(published, [updated, updated]);
  assert.deepEqual((await readMenu(slug)).set_menus, [{
    id, name: "Formule midi", description: "Entrée + plat", price_cents: 1900,
  }]);
});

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
  assert.deepEqual(Object.keys(first).sort(), ["categories", "name", "photo", "practical_info", "published_at", "set_menus", "slug"]);
  assert.deepEqual(first.set_menus, []);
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

test("Auth et PostgREST publient les tags déclarés avec le catalogue", async () => {
  if (!key?.startsWith("sb_publishable_")) {
    throw new Error("Renseigner BENTO_LOCAL_SUPABASE_PUBLISHABLE_KEY avec la clé Publishable de la pile locale.");
  }

  const [ownerA, ownerB] = await Promise.all([createOwner(), createOwner()]);
  const slug = `catalogue-${randomUUID()}`;
  const restaurant = await insert("restaurants", ownerA.token, { slug, name: "Recette catalogue" });
  const currentRevision = async () => {
    const [current] = await request(`/rest/v1/restaurants?id=eq.${restaurant.id}&select=draft_revision`, { token: ownerA.token });
    return current.draft_revision;
  };
  const category = {
    target_restaurant: restaurant.id, target_category: null, expected_revision: restaurant.draft_revision,
    category_name: "Petits plats", request_id: randomUUID(),
  };
  await serviceRpc("save_catalogue_category", category, undefined, { statuses: [401, 403, 404] });
  await serviceRpc("save_catalogue_category", category, ownerB.token, { statuses: [403], errorCode: "42501" });
  assert.equal(await serviceRpc("save_catalogue_category", category, ownerA.token), category.request_id);
  assert.equal(await serviceRpc("save_catalogue_category", category, ownerA.token), category.request_id);

  const newDish = {
    target_restaurant: restaurant.id, target_category: category.request_id, target_dish: null,
    expected_revision: await currentRevision(), dish_name: "Lentilles", dish_description: "Aux herbes",
    dish_price_cents: 900, vegetarian: false, vegan: true, request_id: randomUUID(),
  };
  await serviceRpc("save_catalogue_dish", newDish, ownerB.token, { statuses: [403], errorCode: "42501" });
  const dishId = await serviceRpc("save_catalogue_dish", newDish, ownerA.token);
  assert.equal(dishId, newDish.request_id);
  assert.equal(await serviceRpc("save_catalogue_dish", newDish, ownerA.token), dishId);
  await serviceRpc("save_catalogue_dish", { ...newDish, request_id: randomUUID() }, ownerA.token,
    { statuses: [500], errorCode: "40001" });
  assert.equal(await readMenu(slug), null);

  const taggedRevision = await currentRevision();
  await publish(restaurant.id, taggedRevision, ownerA.token);
  const findDish = async () => (await readMenu(slug)).categories[0].dishes[0];
  const firstPublished = await findDish();
  assert.equal(firstPublished.is_vegetarian, false);
  assert.equal(firstPublished.is_vegan, true);

  await serviceRpc("update_dish_price", {
    target_restaurant: restaurant.id, target_dish: dishId, expected_price_cents: 900, new_price_cents: 1100,
  }, ownerA.token);
  await serviceRpc("save_catalogue_dish", {
    ...newDish, target_dish: dishId, request_id: null, expected_revision: taggedRevision,
    dish_price_cents: null, vegetarian: true,
  }, ownerA.token);
  assert.deepEqual(await findDish(), { ...firstPublished, price_cents: 1100 });
  await publish(restaurant.id, taggedRevision, ownerA.token, { statuses: [500], errorCode: "40001" });
  await publish(restaurant.id, await currentRevision(), ownerA.token);
  assert.deepEqual(await findDish(), { ...firstPublished, price_cents: 1100, is_vegetarian: true });

  const archive = {
    target_restaurant: restaurant.id, target_category: category.request_id, target_dish: null,
    expected_revision: await currentRevision(),
  };
  await serviceRpc("archive_catalogue_item", archive, ownerB.token, { statuses: [403], errorCode: "42501" });
  assert.equal(await serviceRpc("archive_catalogue_item", archive, ownerA.token), category.request_id);
  await publish(restaurant.id, await currentRevision(), ownerA.token, { statuses: [400], errorCode: "23514" });
  assert.equal((await findDish()).id, dishId);
});
