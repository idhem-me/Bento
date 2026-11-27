import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import { test } from "node:test";
import { PGlite } from "@electric-sql/pglite";

const root = new URL("../supabase/", import.meta.url);
const migrationDirectory = new URL("migrations/", root);
const migrations = (await readdir(migrationDirectory)).filter((file) => file.endsWith(".sql")).sort();
const seed = await readFile(new URL("seed.sql", root), "utf8");

const ownerA = "00000000-0000-4000-8000-000000000001";
const ownerB = "00000000-0000-4000-8000-000000000002";
const restaurantA = "00000000-0000-4000-8000-000000000101";
const restaurantB = "00000000-0000-4000-8000-000000000102";
const categoryA = "00000000-0000-4000-8000-000000000201";
const dishA = "00000000-0000-4000-8000-000000000301";
const otherDishOfA = "00000000-0000-4000-8000-000000000303";
const translationMigration = "20261120000100_translations.sql";
const practicalInfoMigration = "20261120000200_practical_info.sql";
const photoMigration = "20261121000000_menu_photos.sql";

async function createDatabase(t, files = migrations) {
  const db = await PGlite.create();
  t.after(() => db.close());

  // Managed Supabase prerequisites represented within the local PostgreSQL engine.
  await db.exec(`
    create role anon nologin;
    create role authenticated nologin;
    create role service_role nologin bypassrls;
    create schema auth;
    create table auth.users (id uuid primary key);
    create function auth.uid() returns uuid language sql stable
      as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    grant usage on schema auth to anon, authenticated, service_role;
    grant execute on function auth.uid() to anon, authenticated, service_role;
    create schema storage;
    create table storage.buckets (
      id text primary key, name text not null, public boolean not null default false,
      file_size_limit bigint, allowed_mime_types text[]
    );
    create table storage.objects (
      id uuid primary key default gen_random_uuid(), bucket_id text references storage.buckets(id),
      name text not null, metadata jsonb
    );
    alter table storage.objects enable row level security;
    grant usage on schema storage to anon, authenticated, service_role;
    grant select on storage.objects to anon, authenticated, service_role;
  `);

  assert.ok(files.length > 0);
  for (const migration of files) {
    await db.exec(await readFile(new URL(migration, migrationDirectory), "utf8"));
  }

  const { rows } = await db.query("select count(*)::int as count from public.restaurants");
  assert.equal(rows[0].count, 0);
  await db.exec(seed);
  return db;
}

function asRole(db, role, subject = "") {
  assert.ok(["anon", "authenticated", "service_role"].includes(role));
  return (sql, params = []) => db.transaction(async (tx) => {
    await tx.exec(`set local role ${role}`);
    await tx.query("select set_config('request.jwt.claim.sub', $1, true)", [subject]);
    return tx.query(sql, params);
  });
}

async function publishedMenu(query, slug = "table-du-parc") {
  const { rows } = await query("select public.read_published_menu($1) as menu", [slug]);
  return rows[0].menu;
}

async function revision(query, restaurant = restaurantA) {
  const { rows } = await query(
    "select draft_revision::text as revision from public.restaurants where id = $1",
    [restaurant],
  );
  return rows[0].revision;
}

async function ownerTranslations(query, restaurant = restaurantA) {
  const { rows } = await query("select public.read_menu_translations($1) as texts", [restaurant]);
  return rows[0].texts;
}

async function publishedMenuEnglish(query, slug = "table-du-parc") {
  const { rows } = await query("select public.read_published_menu_en($1) as menu", [slug]);
  return rows[0].menu;
}

function updateTranslation(query, text, action, english = null, restaurant = restaurantA) {
  return query("select public.update_menu_translation($1,$2,$3,$4,$5)",
    [restaurant, text.id, text.revision, action, english]);
}

async function claimTranslation(query) {
  const { rows } = await query("select public.claim_menu_translation() as claim");
  return rows[0].claim;
}

async function finishTranslation(query, claim, english) {
  const { rows } = await query("select public.finish_menu_translation($1,$2,$3) as applied",
    [claim.id, claim.token, english]);
  return rows[0].applied;
}

async function claimTranslationFor(query, textId) {
  for (let claim = await claimTranslation(query); claim; claim = await claimTranslation(query)) {
    if (claim.id === textId) return claim;
    assert.equal(await finishTranslation(query, claim, `Translated ${claim.source}`), true);
  }
  assert.fail("Queued translation was not claimable");
}

test("owner access, tenant integrity and protection of privileged state", async (t) => {
  const db = await createDatabase(t);
  const anonymous = asRole(db, "anon");
  const owner = asRole(db, "authenticated", ownerA);
  const otherOwner = asRole(db, "authenticated", ownerB);
  const service = asRole(db, "service_role");

  assert.deepEqual((await owner("select id from public.restaurants")).rows, [{ id: restaurantA }]);
  assert.deepEqual((await otherOwner("select id from public.restaurants")).rows, [{ id: restaurantB }]);
  assert.equal((await owner("select id from public.categories")).rows.length, 2);
  assert.equal((await otherOwner("select id from public.dishes where id = $1", [dishA])).rows.length, 0);
  assert.equal(
    (await otherOwner("update public.dishes set name = 'Denied' where id = $1", [dishA])).affectedRows,
    0,
  );
  await assert.rejects(() => anonymous("select * from public.restaurants"), { code: "42501" });
  await assert.rejects(() => anonymous("select * from public.categories"), { code: "42501" });
  await assert.rejects(() => anonymous("select * from public.dishes"), { code: "42501" });
  await assert.rejects(() => owner("select * from bento_private.menu_publications"), { code: "42501" });
  await assert.rejects(() => service("select * from public.restaurants"), { code: "42501" });

  await assert.rejects(
    () => otherOwner("insert into public.categories (restaurant_id, name) values ($1, 'Denied')", [restaurantA]),
    { code: "42501" },
  );
  await assert.rejects(
    () => otherOwner(
      "insert into public.dishes (restaurant_id, category_id, name, price_cents) values ($1, $2, 'Denied', 400)",
      [restaurantB, categoryA],
    ),
    { code: "23503" },
  );

  await assert.rejects(
    () => owner("update public.restaurants set owner_id = $1 where id = $2", [ownerB, restaurantA]),
    { code: "42501" },
  );
  await assert.rejects(
    () => owner("update public.restaurants set published_revision = 0 where id = $1", [restaurantA]),
    { code: "42501" },
  );
  await assert.rejects(
    () => owner("update public.dishes set price_cents = -1 where id = $1", [dishA]),
    { code: "23514" },
  );
  const { rows } = await owner("insert into public.restaurants (slug, name) values ('cafe-local', 'Café local') returning owner_id");
  assert.deepEqual(rows, [{ owner_id: ownerA }]);
});

test("publication projects the selected draft and preserves live prices", async (t) => {
  const db = await createDatabase(t);
  const anonymous = asRole(db, "anon");
  const owner = asRole(db, "authenticated", ownerA);
  const otherOwner = asRole(db, "authenticated", ownerB);
  const publish = (draftRevision) => owner("select public.publish_menu($1, $2)", [restaurantA, draftRevision]);
  const initialRevision = await revision(owner);

  assert.equal(await publishedMenu(anonymous), null);
  await assert.rejects(
    () => anonymous("select public.publish_menu($1, $2)", [restaurantA, initialRevision]),
    { code: "42501" },
  );
  await assert.rejects(
    () => otherOwner("select public.publish_menu($1, $2)", [restaurantA, initialRevision]),
    { code: "42501" },
  );

  await publish(initialRevision);
  const first = await publishedMenu(anonymous);
  assert.deepEqual(Object.keys(first).sort(), ["categories", "name", "photo", "practical_info", "published_at", "set_menus", "slug"]);
  assert.deepEqual(first.set_menus, []);
  assert.deepEqual(first.categories.map((category) => category.name), ["Entrées", "Plats"]);
  assert.equal(first.categories[1].dishes[0].name, "Risotto");
  assert.equal(await publishedMenu(anonymous, "atelier-du-quai"), null);
  await publish(initialRevision);
  assert.deepEqual(await publishedMenu(anonymous), first);

  await owner("update public.restaurants set name = 'Nouvelle table' where id = $1", [restaurantA]);
  await owner("update public.dishes set name = 'Risotto du jour' where id = $1", [dishA]);
  assert.deepEqual(await publishedMenu(anonymous), first);
  const updatedRevision = await revision(owner);
  await assert.rejects(() => publish(initialRevision), { code: "40001" });

  await owner("update public.dishes set price_cents = 1500 where id = $1", [dishA]);
  assert.equal(await revision(owner), updatedRevision);
  const live = await publishedMenu(anonymous);
  assert.equal(live.categories[1].dishes[0].price_cents, 1500);
  assert.equal(live.categories[1].dishes[0].name, "Risotto");

  await publish(updatedRevision);
  const next = await publishedMenu(anonymous);
  assert.equal(next.name, "Nouvelle table");
  assert.equal(next.categories[1].dishes[0].name, "Risotto du jour");
  assert.equal(next.categories[1].dishes[0].price_cents, 1500);

  await owner("update public.categories set archived_at = now() where restaurant_id = $1", [restaurantA]);
  const emptyRevision = await revision(owner);
  await assert.rejects(() => publish(emptyRevision), { code: "23514" });
  assert.deepEqual(await publishedMenu(anonymous), next);

  await owner("update public.categories set archived_at = null where id = $1", [categoryA]);
  await publish(await revision(owner));
  const archived = await publishedMenu(anonymous);
  assert.deepEqual(archived.categories.map((category) => category.name), ["Plats"]);
});


function saveFirstDish(query, overrides = {}, checked = false) {
  const input = {
    restaurant: null,
    category: null,
    dish: null,
    restaurantName: "  Café local  ",
    categoryName: "Plats",
    dishName: "Soupe",
    description: null,
    price: 600,
    slug: "cafe-local",
    expectedRevision: null,
    expectedPrice: null,
    ...overrides,
  };

  const params = [
    input.restaurant,
    input.category,
    input.dish,
    input.restaurantName,
    input.categoryName,
    input.dishName,
    input.description,
    input.price,
    input.slug,
    input.expectedRevision,
  ];
  if (checked) {
    return query("select public.save_first_dish_checked($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) as id",
      [...params, input.expectedPrice]);
  }
  return query("select public.save_first_dish($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) as id", params);
}

test("first-dish save creates a complete private draft or rolls back together", async (t) => {
  const db = await createDatabase(t);
  const anonymous = asRole(db, "anon");
  const owner = asRole(db, "authenticated", ownerA);

  await assert.rejects(() => saveFirstDish(anonymous), { code: "42501" });
  await assert.rejects(() => saveFirstDish(owner, { dishName: "\n\t" }), { code: "23514" });
  await assert.rejects(() => saveFirstDish(owner, { price: -1 }), { code: "23514" });
  assert.deepEqual((await owner("select id from public.restaurants where slug = 'cafe-local'")).rows, []);

  const { rows } = await saveFirstDish(owner);
  const restaurant = rows[0].id;
  const draft = await owner(
    `select r.name as restaurant_name, c.name as category_name, d.name as dish_name,
            d.description, d.price_cents, r.published_revision
     from public.restaurants r
     join public.categories c on c.restaurant_id = r.id
     join public.dishes d on d.restaurant_id = r.id and d.category_id = c.id
     where r.id = $1`,
    [restaurant],
  );
  assert.deepEqual(draft.rows, [{
    restaurant_name: "Café local",
    category_name: "Plats",
    dish_name: "Soupe",
    description: "",
    price_cents: 600,
    published_revision: null,
  }]);
  assert.equal(await publishedMenu(anonymous, "cafe-local"), null);

  await assert.rejects(() => saveFirstDish(owner, { dishName: "Doublon" }), { code: "23505" });
  assert.equal((await owner("select id from public.dishes where restaurant_id = $1", [restaurant])).rows.length, 1);
  await owner("select public.publish_menu($1, $2)", [restaurant, await revision(owner, restaurant)]);
  assert.equal((await publishedMenu(anonymous, "cafe-local")).categories[0].dishes[0].name, "Soupe");
});

test("first-dish save preserves ownership, parent IDs and revision conflicts", async (t) => {
  const db = await createDatabase(t);
  const owner = asRole(db, "authenticated", ownerA);
  const otherOwner = asRole(db, "authenticated", ownerB);
  const anonymous = asRole(db, "anon");
  const initialRevision = await revision(owner);
  const update = {
    restaurant: restaurantA,
    restaurantName: "Table du Parc",
    category: categoryA,
    dish: dishA,
    dishName: "Risotto",
    description: "Champignons",
    price: 1400,
    slug: null,
    expectedRevision: initialRevision,
  };

  await assert.rejects(() => saveFirstDish(otherOwner, update), { code: "42501" });
  await assert.rejects(() => saveFirstDish(owner, { ...update, expectedRevision: null }), { code: "40001" });
  await assert.rejects(() => saveFirstDish(owner, { ...update, category: null }), { code: "22023" });
  await assert.rejects(() => saveFirstDish(owner, {
    ...update,
    category: "00000000-0000-4000-8000-000000000202",
  }), { code: "42501" });

  await assert.rejects(() => saveFirstDish(owner, {
    ...update,
    restaurantName: "Nom à annuler",
    categoryName: "Catégorie à annuler",
    dish: "00000000-0000-4000-8000-000000000303",
  }), { code: "42501" });
  assert.equal(await revision(owner), initialRevision);
  assert.deepEqual((await owner("select name from public.restaurants where id = $1", [restaurantA])).rows,
    [{ name: "Table du Parc" }]);
  assert.deepEqual((await owner("select name from public.categories where id = $1", [categoryA])).rows,
    [{ name: "Plats" }]);

  await owner("select public.publish_menu($1, $2)", [restaurantA, initialRevision]);
  assert.deepEqual((await saveFirstDish(owner, { ...update, price: 1490 })).rows, [{ id: restaurantA }]);
  assert.equal(await revision(owner), initialRevision);
  assert.equal((await publishedMenu(anonymous)).categories[1].dishes[0].price_cents, 1490);

  await saveFirstDish(owner, { ...update, dishName: "Risotto du jour", price: 1490 });
  await assert.rejects(() => saveFirstDish(owner, update), { code: "40001" });
  assert.equal((await publishedMenu(anonymous)).categories[1].dishes[0].name, "Risotto");

  const { rows } = await owner(
    "insert into public.restaurants (slug, name) values ('brouillon-partiel', 'Brouillon partiel') returning id",
  );
  const partialRestaurant = rows[0].id;
  await saveFirstDish(owner, {
    restaurant: partialRestaurant,
    restaurantName: "Brouillon partiel",
    expectedRevision: await revision(owner, partialRestaurant),
    slug: null,
  });
  assert.equal(
    (await owner("select id from public.dishes where restaurant_id = $1", [partialRestaurant])).rows.length,
    1,
  );
});

test("service updates affect only the active publication and preserve its revision", async (t) => {
  const db = await createDatabase(t);
  const anonymous = asRole(db, "anon");
  const owner = asRole(db, "authenticated", ownerA);
  const otherOwner = asRole(db, "authenticated", ownerB);
  const service = asRole(db, "service_role", ownerA);
  const price = (query, expected, next) => query("select public.update_dish_price($1,$2,$3,$4) as ok",
    [restaurantA, dishA, expected, next]);
  const available = (query, dish, expected, next) => query("select public.update_dish_availability($1,$2,$3,$4) as ok",
    [restaurantA, dish, expected, next]);
  const visibility = (query, expected, next) => query("select public.update_sold_out_visibility($1,$2,$3) as ok",
    [restaurantA, expected, next]);
  const liveIds = async (query) => (await query("select public.read_live_dish_ids($1) as ids", [restaurantA])).rows[0].ids;

  assert.deepEqual(await liveIds(owner), []);
  for (const denied of [anonymous, otherOwner, service]) {
    await assert.rejects(() => liveIds(denied), { code: "42501" });
    await assert.rejects(() => price(denied, 1400, 1500), { code: "42501" });
    await assert.rejects(() => available(denied, dishA, true, false), { code: "42501" });
    await assert.rejects(() => visibility(denied, true, false), { code: "42501" });
  }
  await assert.rejects(() => owner("update public.dishes set is_available = false where id = $1", [dishA]), { code: "42501" });
  await assert.rejects(() => owner("update public.restaurants set show_sold_out = false where id = $1", [restaurantA]), { code: "42501" });
  await assert.rejects(() => available(owner, "00000000-0000-4000-8000-000000000302", true, false), { code: "42501" });
  await assert.rejects(() => price(owner, 1400, -1), { code: "23514" });
  await assert.rejects(() => available(owner, dishA, null, false), { code: "22023" });
  await assert.rejects(() => visibility(owner, true, null), { code: "22023" });

  const initialRevision = await revision(owner);
  await owner("select public.publish_menu($1, $2)", [restaurantA, initialRevision]);
  assert.deepEqual(await liveIds(owner), [otherDishOfA, dishA]);
  assert.deepEqual((await price(owner, 1400, 1500)).rows, [{ ok: true }]);
  assert.deepEqual((await price(owner, 1400, 1500)).rows, [{ ok: true }]);
  await assert.rejects(() => price(owner, 1400, 1600), { code: "40001" });
  await available(owner, dishA, true, false);
  await available(owner, dishA, true, false);
  await assert.rejects(() => available(owner, dishA, true, true), { code: "40001" });
  assert.equal(await revision(owner), initialRevision);
  const visible = await publishedMenu(anonymous);
  assert.equal(visible.categories[1].dishes[0].price_cents, 1500);
  assert.equal(visible.categories[1].dishes[0].is_available, false);
  assert.equal(visible.categories[0].dishes[0].is_available, true);

  await visibility(owner, true, false);
  await visibility(owner, true, false);
  await assert.rejects(() => visibility(owner, true, true), { code: "40001" });
  assert.deepEqual((await publishedMenu(anonymous)).categories.map(({ name }) => name), ["Entrées"]);
  assert.deepEqual(await liveIds(owner), [otherDishOfA, dishA]);
  await available(owner, otherDishOfA, true, false);
  assert.deepEqual((await publishedMenu(anonymous)).categories, []);

  const { rows: [newDish] } = await owner(
    "insert into public.dishes (restaurant_id, category_id, name, price_cents) values ($1,$2,'Plat inédit',850) returning id",
    [restaurantA, categoryA],
  );
  await available(owner, newDish.id, true, false);
  assert.deepEqual((await publishedMenu(anonymous)).categories, []);
  assert.ok(!(await liveIds(owner)).includes(newDish.id));
  await owner("select public.publish_menu($1, $2)", [restaurantA, await revision(owner)]);
  assert.ok((await liveIds(owner)).includes(newDish.id));
  assert.deepEqual((await publishedMenu(anonymous)).categories, []);

  await available(owner, dishA, false, true);
  const restored = await publishedMenu(anonymous);
  assert.deepEqual(restored.categories.map(({ name }) => name), ["Plats"]);
  assert.equal(restored.categories[0].dishes[0].price_cents, 1500);
  assert.equal(restored.categories[0].dishes[0].is_available, true);
});

test("checked editorial edits do not overwrite a newer service price", async (t) => {
  const db = await createDatabase(t);
  const owner = asRole(db, "authenticated", ownerA);
  const otherOwner = asRole(db, "authenticated", ownerB);
  const expectedRevision = await revision(owner);
  const save = {
    restaurant: restaurantA,
    restaurantName: "Table du Parc",
    category: categoryA,
    dish: dishA,
    dishName: "Risotto révisé",
    description: "Champignons",
    price: 1400,
    slug: null,
    expectedRevision,
    expectedPrice: 1400,
  };

  await owner("select public.update_dish_price($1,$2,1400,1500)", [restaurantA, dishA]);
  await assert.rejects(() => saveFirstDish(otherOwner, save, true), { code: "42501" });
  await assert.rejects(() => saveFirstDish(owner, { ...save, price: 1600 }, true), { code: "40001" });
  assert.equal(await revision(owner), expectedRevision);
  await saveFirstDish(owner, save, true);
  assert.deepEqual((await owner("select name, price_cents from public.dishes where id = $1", [dishA])).rows,
    [{ name: "Risotto révisé", price_cents: 1500 }]);
  const latest = { ...save, expectedRevision: await revision(owner) };
  await saveFirstDish(owner, { ...latest, price: 1500 }, true);
  await saveFirstDish(owner, { ...latest, expectedPrice: 1500, price: 1600 }, true);
  assert.equal((await owner("select price_cents from public.dishes where id = $1", [dishA])).rows[0].price_cents, 1600);
});

test("catalogue upgrade preserves the previous public revision and snapshots independent tags", async (t) => {
  const migration = "20261117000100_catalogue_filters.sql";
  const db = await createDatabase(t, migrations.filter((file) => file < migration));
  const visitor = asRole(db, "anon");
  const owner = asRole(db, "authenticated", ownerA);
  const otherOwner = asRole(db, "authenticated", ownerB);
  const serviceRole = asRole(db, "service_role", ownerA);
  const categoryB = "00000000-0000-4000-8000-000000000202";
  const newCategory = "00000000-0000-4000-8000-000000000204";
  const firstDishId = "00000000-0000-4000-8000-000000000304";
  const secondDishId = "00000000-0000-4000-8000-000000000305";
  const publish = (expected) => owner("select public.publish_menu($1, $2)", [restaurantA, expected]);
  const saveCategory = (who, expected, name, requestId, category = null) => who(
    "select public.save_catalogue_category($1, $2, $3, $4, $5) as id",
    [restaurantA, category, expected, name, requestId],
  );
  const saveDish = (who, expected, input) => who(
    "select public.save_catalogue_dish($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) as id",
    [restaurantA, input.category, input.dish ?? null, expected, input.name, input.description ?? "",
      input.price ?? null, input.vegetarian, input.vegan, input.requestId ?? null],
  );
  const archive = (who, expected, category, dish = null) => who(
    "select public.archive_catalogue_item($1,$2,$3,$4) as id", [restaurantA, category, dish, expected],
  );

  const initialRevision = await revision(owner);
  await publish(initialRevision);
  const previous = await publishedMenu(visitor);
  assert.equal(Object.hasOwn(previous.categories[1].dishes[0], "is_vegan"), false);
  await db.exec(await readFile(new URL(migration, migrationDirectory), "utf8"));
  const original = await publishedMenu(visitor);
  assert.equal(await revision(owner), initialRevision);
  assert.deepEqual(original.categories[1].dishes[0], {
    ...previous.categories[1].dishes[0], is_vegetarian: false, is_vegan: false,
  });

  const salad = { category: newCategory, name: "Salade", price: 900, vegetarian: true, vegan: false, requestId: firstDishId };
  const lentils = { category: newCategory, name: "Lentilles", price: 1000, vegetarian: false, vegan: true, requestId: secondDishId };
  for (const denied of [visitor, otherOwner, serviceRole]) {
    await assert.rejects(() => saveCategory(denied, initialRevision, "Desserts", newCategory), { code: "42501" });
    await assert.rejects(() => saveDish(denied, initialRevision, { ...salad, category: categoryA }), { code: "42501" });
    await assert.rejects(() => archive(denied, initialRevision, categoryA), { code: "42501" });
  }
  await assert.rejects(() => saveDish(owner, initialRevision, { ...salad, category: categoryB }), { code: "42501" });
  await assert.rejects(() => saveCategory(owner, initialRevision, "\t\n", newCategory), { code: "23514" });
  await assert.rejects(() => owner("update public.dishes set is_vegan = true where id = $1", [dishA]), { code: "42501" });

  assert.deepEqual((await saveCategory(owner, initialRevision, "Menu du jour", newCategory)).rows, [{ id: newCategory }]);
  await saveCategory(owner, initialRevision, " Menu du jour ", newCategory);
  await assert.rejects(() => saveCategory(owner, initialRevision, "Autre nom", newCategory), { code: "40001" });
  const categoryRevision = await revision(owner);
  assert.deepEqual((await saveDish(owner, categoryRevision, salad)).rows, [{ id: firstDishId }]);
  assert.deepEqual((await saveDish(owner, categoryRevision, salad)).rows, [{ id: firstDishId }]);
  await assert.rejects(() => saveDish(owner, categoryRevision, lentils), { code: "40001" });
  await saveDish(owner, await revision(owner), lentils);
  assert.deepEqual(await publishedMenu(visitor), original);

  const taggedRevision = await revision(owner);
  await assert.rejects(() => publish(initialRevision), { code: "40001" });
  await publish(taggedRevision);
  const tagged = await publishedMenu(visitor);
  assert.deepEqual(tagged.categories.map(({ name }) => name), ["Entrées", "Plats", "Menu du jour"]);
  assert.deepEqual(tagged.categories[2].dishes.map(({ id, is_vegetarian, is_vegan }) => [id, is_vegetarian, is_vegan]),
    [[firstDishId, true, false], [secondDishId, false, true]]);

  await owner("select public.update_dish_price($1,$2,900,1100)", [restaurantA, firstDishId]);
  await owner("select public.update_dish_availability($1,$2,true,false)", [restaurantA, firstDishId]);
  await saveDish(owner, taggedRevision, { category: newCategory, dish: firstDishId, name: "Salade fraîche", vegetarian: true, vegan: true });
  const beforeRepublish = (await publishedMenu(visitor)).categories[2].dishes[0];
  assert.equal(beforeRepublish.is_vegan, false);
  assert.equal(beforeRepublish.price_cents, 1100);
  assert.equal(beforeRepublish.is_available, false);
  await publish(await revision(owner));
  const afterRepublish = (await publishedMenu(visitor)).categories[2].dishes[0];
  assert.equal(afterRepublish.is_vegan, true);
  assert.equal(afterRepublish.price_cents, 1100);
  assert.equal(afterRepublish.is_available, false);

  const beforeArchive = await revision(owner);
  await assert.rejects(() => archive(owner, beforeArchive, categoryA, secondDishId), { code: "42501" });
  await archive(owner, beforeArchive, newCategory, secondDishId);
  await archive(owner, beforeArchive, newCategory, secondDishId);
  await archive(owner, await revision(owner), newCategory);
  assert.equal((await publishedMenu(visitor)).categories[2].dishes.length, 2);
  await publish(await revision(owner));
  assert.deepEqual((await publishedMenu(visitor)).categories.map(({ name }) => name), ["Entrées", "Plats"]);
  assert.equal((await owner("select count(*)::int as count from public.dishes where category_id = $1", [newCategory])).rows[0].count, 2);
});

test("set menus upgrade an existing publication and keep their editorial prices private until publish", async (t) => {
  const migration = "20261120000000_set_menus.sql";
  const db = await createDatabase(t, migrations.filter((file) => file < migration));
  const visitor = asRole(db, "anon");
  const owner = asRole(db, "authenticated", ownerA);
  const otherOwner = asRole(db, "authenticated", ownerB);
  const id = "00000000-0000-4000-8000-000000000401";
  const publish = (expected) => owner("select public.publish_menu($1, $2)", [restaurantA, expected]);
  const save = (query, expected, target, request, price, description = "Entrée + plat\nDessert au choix +3 €") => query(
    "select public.save_set_menu($1,$2,$3,$4,$5,$6,$7) as id",
    [restaurantA, target, expected, request, "Formule midi", description, price],
  );
  const archive = (query, expected) => query("select public.archive_set_menu($1,$2,$3)", [restaurantA, id, expected]);

  const initial = await revision(owner);
  await publish(initial);
  const beforeUpgrade = await publishedMenu(visitor);
  await db.exec(await readFile(new URL(migration, migrationDirectory), "utf8"));
  assert.deepEqual(await publishedMenu(visitor), { ...beforeUpgrade, set_menus: [] });
  assert.equal(await revision(owner), initial);

  await assert.rejects(() => save(visitor, initial, null, id, 1900), { code: "42501" });
  await assert.rejects(() => save(otherOwner, initial, null, id, 1900), { code: "42501" });
  await assert.rejects(() => visitor("select id from public.set_menus"), { code: "42501" });
  await assert.rejects(() => save(owner, initial, null, id, -1), { code: "23514" });
  await assert.rejects(() => save(owner, initial, null, id, 1900, " \t "), { code: "23514" });
  assert.deepEqual((await save(owner, initial, null, id, 1900)).rows, [{ id }]);
  assert.deepEqual((await save(owner, initial, null, id, 1900)).rows, [{ id }]);
  assert.deepEqual((await otherOwner("select id from public.set_menus")).rows, []);
  assert.deepEqual((await publishedMenu(visitor)).set_menus, []);

  const created = await revision(owner);
  await assert.rejects(() => publish(initial), { code: "40001" });
  await publish(created);
  assert.deepEqual((await publishedMenu(visitor)).set_menus, [{
    id, name: "Formule midi", description: "Entrée + plat\nDessert au choix +3 €", price_cents: 1900,
  }]);

  const liveDish = beforeUpgrade.categories.flatMap(({ dishes }) => dishes).find((dish) => dish.id === dishA);
  await owner("select public.update_dish_price($1,$2,$3,1600)", [restaurantA, dishA, liveDish.price_cents]);
  await owner("select public.update_dish_availability($1,$2,true,false)", [restaurantA, dishA]);
  await save(owner, created, id, null, 2100, "Plat + dessert");
  assert.equal((await publishedMenu(visitor)).set_menus[0].price_cents, 1900);
  const edited = await revision(owner);
  await assert.rejects(() => archive(owner, created), { code: "40001" });
  await publish(edited);
  const afterUpdate = await publishedMenu(visitor);
  assert.deepEqual(afterUpdate.set_menus, [{ id, name: "Formule midi", description: "Plat + dessert", price_cents: 2100 }]);
  const updatedDish = afterUpdate.categories.flatMap(({ dishes }) => dishes).find((dish) => dish.id === dishA);
  assert.equal(updatedDish.price_cents, 1600);
  assert.equal(updatedDish.is_available, false);

  await assert.rejects(() => archive(otherOwner, edited), { code: "42501" });
  await archive(owner, edited);
  await archive(owner, edited);
  assert.equal((await publishedMenu(visitor)).set_menus.length, 1);
  await publish(await revision(owner));
  assert.deepEqual((await publishedMenu(visitor)).set_menus, []);
});

test("translation upgrade separates the active source from unpublished changes and preserves corrections", async (t) => {
  const db = await createDatabase(t, migrations.filter((file) => file < translationMigration));
  const visitor = asRole(db, "anon");
  const owner = asRole(db, "authenticated", ownerA);
  const otherOwner = asRole(db, "authenticated", ownerB);
  const worker = asRole(db, "service_role");
  const formulaId = "00000000-0000-4000-8000-000000000401";
  const saveFormula = async (target, request, description) => owner(
    "select public.save_set_menu($1,$2,$3,$4,'Formule midi',$5,1900)",
    [restaurantA, target, await revision(owner), request, description],
  );
  const publish = async () => owner("select public.publish_menu($1,$2)", [restaurantA, await revision(owner)]);
  const field = async (itemId, fieldName, source) => {
    const row = (await ownerTranslations(owner)).find((text) =>
      text.item_id === itemId && text.field === fieldName && text.source === source);
    assert.ok(row, `Missing translation source for ${fieldName}: ${source}`);
    return row;
  };
  const dishKey = `dish:${dishA}:name`;
  const formulaKey = `set_menu:${formulaId}:description`;

  await owner("select public.save_catalogue_dish($1,$2,$3,$4,'Risotto','Champignons',null,true,true,null)",
    [restaurantA, categoryA, dishA, await revision(owner)]);
  await saveFormula(null, formulaId, "Entrée + plat");
  await publish();
  const original = await publishedMenu(visitor);
  await saveFormula(formulaId, null, "Plat + dessert");
  const draftRevision = await revision(owner);

  await db.exec(await readFile(new URL(translationMigration, migrationDirectory), "utf8"));
  assert.equal(await revision(owner), draftRevision);
  assert.deepEqual(await publishedMenu(visitor), original);
  assert.deepEqual(await publishedMenuEnglish(visitor), { ...original, translations: {} });
  assert.equal(await publishedMenuEnglish(visitor, "atelier-du-quai"), null);

  const before = await field(formulaId, "description", "Entrée + plat");
  const after = await field(formulaId, "description", "Plat + dessert");
  assert.notEqual(before.id, after.id);
  assert.deepEqual([before.is_draft, before.is_published, after.is_draft, after.is_published], [false, true, true, false]);
  await assert.rejects(() => ownerTranslations(visitor), { code: "42501" });
  await assert.rejects(() => ownerTranslations(otherOwner), { code: "42501" });
  await assert.rejects(() => updateTranslation(otherOwner, after, "save", "Private correction"), { code: "42501" });
  await assert.rejects(() => updateTranslation(owner, after, "save", "Private correction", restaurantB), { code: "42501" });
  await assert.rejects(() => claimTranslation(owner), { code: "42501" });

  await updateTranslation(owner, after, "save", "Main + dessert");
  assert.equal((await publishedMenuEnglish(visitor)).translations[formulaKey], undefined);
  await updateTranslation(owner, before, "save", "Starter + main");
  assert.deepEqual((await publishedMenuEnglish(visitor)).translations[formulaKey], {
    english: "Starter + main", needs_review: false,
  });
  const dish = await field(dishA, "name", "Risotto");
  let claim = await claimTranslationFor(worker, dish.id);
  await assert.rejects(() => finishTranslation(owner, claim, "Forged translation"), { code: "42501" });
  const processing = await field(dishA, "name", "Risotto");
  assert.equal(processing.processing, true);
  await updateTranslation(owner, processing, "save", "Mushroom risotto");
  await assert.rejects(() => updateTranslation(owner, processing, "save", "Stale correction"), { code: "40001" });
  assert.equal(await finishTranslation(worker, claim, "Late automated version"), false);
  assert.deepEqual((await publishedMenuEnglish(visitor)).translations[dishKey], {
    english: "Mushroom risotto", needs_review: false,
  });
  await updateTranslation(owner, await field(formulaId, "description", "Entrée + plat"), "regenerate");
  const oldFormulaClaim = await claimTranslationFor(worker, before.id);

  await owner("select public.save_catalogue_dish($1,$2,$3,$4,'Risotto de saison','Champignons',null,true,true,null)",
    [restaurantA, categoryA, dishA, await revision(owner)]);
  const nextDish = await field(dishA, "name", "Risotto de saison");
  assert.equal(nextDish.status, "needs_review");
  assert.equal(nextDish.english, "Mushroom risotto");
  assert.equal((await publishedMenuEnglish(visitor)).translations[dishKey].needs_review, false);

  await publish();
  assert.equal(await finishTranslation(worker, oldFormulaClaim, "Previous edition"), false);
  const published = await publishedMenuEnglish(visitor);
  assert.equal(published.set_menus[0].description, "Plat + dessert");
  assert.deepEqual(published.translations[formulaKey], { english: "Main + dessert", needs_review: false });
  assert.deepEqual(published.translations[dishKey], { english: "Mushroom risotto", needs_review: true });

  await updateTranslation(owner, await field(dishA, "name", "Risotto de saison"), "confirm");
  assert.equal((await publishedMenuEnglish(visitor)).translations[dishKey].needs_review, false);
  await updateTranslation(owner, await field(dishA, "name", "Risotto de saison"), "regenerate");
  claim = await claimTranslationFor(worker, nextDish.id);
  assert.equal(await finishTranslation(worker, claim, "Seasonal risotto"), true);
  assert.deepEqual((await publishedMenuEnglish(visitor)).translations[dishKey], {
    english: "Seasonal risotto", needs_review: false,
  });

  const beforeService = await ownerTranslations(owner);
  await owner("select public.update_dish_price($1,$2,1400,1500)", [restaurantA, dishA]);
  await owner("select public.update_dish_availability($1,$2,true,false)", [restaurantA, dishA]);
  assert.deepEqual(await ownerTranslations(owner), beforeService);
  const liveDish = (await publishedMenuEnglish(visitor)).categories.flatMap(({ dishes }) => dishes).find(({ id }) => id === dishA);
  assert.deepEqual([liveDish.price_cents, liveDish.is_available, liveDish.is_vegetarian, liveDish.is_vegan], [1500, false, true, true]);
});

test("translation claims reserve character budgets and report the global alert", async (t) => {
  const db = await createDatabase(t);
  const owner = asRole(db, "authenticated", ownerA);
  const otherOwner = asRole(db, "authenticated", ownerB);
  const worker = asRole(db, "service_role");
  const globalScope = "00000000-0000-0000-0000-000000000000";
  const month = "date_trunc('month', now() at time zone 'UTC')::date";
  await db.query(`
    insert into bento_private.translation_monthly_usage (month_start, scope_id, used_characters)
    values (${month}, $1, 1199999), (${month}, $2, 14999)
  `, [globalScope, restaurantA]);

  const otherTexts = await ownerTranslations(otherOwner, restaurantB);
  const claim = await claimTranslation(worker);
  assert.ok(claim && otherTexts.some(({ id }) => id === claim.id), "Only the restaurant with available quota can claim");
  assert.equal(claim.global_alert, true);
  assert.equal(await finishTranslation(worker, claim, null), true);
  assert.equal(await finishTranslation(worker, claim, "Duplicate result"), false);
  const { rows: usage } = await db.query(`
    select scope_id, used_characters from bento_private.translation_monthly_usage where month_start = ${month}
  `);
  const used = new Map(usage.map(({ scope_id, used_characters }) => [scope_id, used_characters]));
  assert.equal(used.get(globalScope), 1199999 + [...claim.source].length);
  assert.equal(used.get(restaurantB), [...claim.source].length);
  assert.equal(used.get(restaurantA), 14999);

  const { rows: pending } = await db.query(`
    select run_at > statement_timestamp() as deferred from bento_private.translation_texts where id = $1
  `, [claim.id]);
  assert.equal(pending[0].deferred, true);
  const expire = () => db.query(`
    update bento_private.translation_texts set run_at = statement_timestamp() - interval '1 hour' where id = $1
  `, [claim.id]);
  await expire();
  const retry = await claimTranslationFor(worker, claim.id);
  assert.equal(retry.global_alert, false);
  await expire();
  const lastAttempt = await claimTranslationFor(worker, claim.id);
  assert.notEqual(retry.token, lastAttempt.token);
  assert.equal(await finishTranslation(worker, retry, "Expired lease"), false);
  assert.equal(await finishTranslation(worker, lastAttempt, null), true);
  const failed = (await ownerTranslations(otherOwner, restaurantB)).find(({ id }) => id === claim.id);
  assert.equal(failed.status, "failed");
  assert.equal(failed.processing, false);
  await updateTranslation(otherOwner, failed, "regenerate", null, restaurantB);

  await db.query(`
    update bento_private.translation_monthly_usage set used_characters = 1499999
    where month_start = ${month} and scope_id = $1
  `, [globalScope]);
  assert.equal(await claimTranslation(worker), null);
  const blocked = (await ownerTranslations(owner)).find(({ status }) => status === "quota");
  assert.ok(blocked, "Restaurant limit is visible to the owner");
  assert.ok((await ownerTranslations(otherOwner, restaurantB)).some(({ status }) => status === "quota"),
    "The global limit also blocks a restaurant under its own limit");
  await updateTranslation(owner, blocked, "save", "Manual English at the limit");
  assert.equal((await ownerTranslations(owner)).find(({ id }) => id === blocked.id).status, "edited");
});

test("provider claims stay scoped and rejected results preserve the active card and corrections", async (t) => {
  const db = await createDatabase(t);
  const owner = asRole(db, "authenticated", ownerA);
  const otherOwner = asRole(db, "authenticated", ownerB);
  const worker = asRole(db, "service_role");
  const visitor = asRole(db, "anon");
  const findDishText = async () => (await ownerTranslations(owner)).find(
    (text) => text.item_id === dishA && text.field === "name",
  );
  const claimScoped = async (query, restaurant) => {
    const { rows } = await query("select public.claim_menu_translation_for_restaurant($1) as claim", [restaurant]);
    return rows[0].claim;
  };
  const rejectClaim = async (query, claim, reason) => {
    const { rows } = await query("select public.fail_menu_translation($1,$2,$3) as applied",
      [claim.id, claim.token, reason]);
    return rows[0].applied;
  };

  await owner("select public.publish_menu($1,$2)", [restaurantA, await revision(owner)]);
  const original = await publishedMenu(visitor);
  const originalEnglish = await publishedMenuEnglish(visitor);
  const text = await findDishText();
  assert.ok(text?.is_published);
  const otherTexts = await ownerTranslations(otherOwner, restaurantB);
  await db.query("update bento_private.translation_texts set run_at = 'infinity' where restaurant_id = $1 and id <> $2",
    [restaurantA, text.id]);

  await assert.rejects(() => claimScoped(visitor, restaurantA), { code: "42501" });
  await assert.rejects(() => claimScoped(owner, restaurantA), { code: "42501" });
  assert.equal(await claimScoped(worker, null), null);
  const quotaClaim = await claimScoped(worker, restaurantA);
  assert.equal(quotaClaim?.id, text.id);
  await assert.rejects(() => rejectClaim(owner, quotaClaim, "quota"), { code: "42501" });
  await assert.rejects(() => rejectClaim(worker, quotaClaim, "unexpected"), { code: "22023" });
  assert.equal(await rejectClaim(worker, quotaClaim, "quota"), true);
  assert.equal((await findDishText()).status, "quota");
  assert.equal(await claimScoped(worker, restaurantA), null);
  assert.deepEqual(await ownerTranslations(otherOwner, restaurantB), otherTexts);
  assert.deepEqual(await publishedMenu(visitor), original);
  assert.deepEqual(await publishedMenuEnglish(visitor), originalEnglish);

  await updateTranslation(owner, await findDishText(), "regenerate");
  const expired = await claimScoped(worker, restaurantA);
  assert.equal(expired?.id, text.id);
  assert.notEqual(expired.token, quotaClaim.token);
  await db.query("update bento_private.translation_texts set run_at = statement_timestamp() - interval '1 second' where id = $1",
    [text.id]);
  assert.equal(await rejectClaim(worker, expired, "configuration"), false);
  const corrected = await claimScoped(worker, restaurantA);
  assert.equal(corrected?.id, text.id);
  assert.notEqual(corrected.token, expired.token);
  await updateTranslation(owner, await findDishText(), "save", "Manual risotto");
  assert.equal(await rejectClaim(worker, corrected, "invalid"), false);
  assert.equal(await finishTranslation(worker, corrected, "Late automated value"), false);
  assert.deepEqual(await publishedMenu(visitor), original);
  assert.deepEqual((await publishedMenuEnglish(visitor)).translations[`dish:${dishA}:name`], {
    english: "Manual risotto", needs_review: false,
  });

  const legacyClaim = await claimTranslation(worker);
  assert.ok(otherTexts.some(({ id }) => id === legacyClaim?.id));
  assert.equal(await rejectClaim(worker, legacyClaim, "configuration"), true);
  const blocked = (await ownerTranslations(otherOwner, restaurantB)).find(({ id }) => id === legacyClaim.id);
  assert.equal(blocked.status, "failed");
  assert.equal(blocked.processing, false);
});

test("practical information upgrades an active bilingual menu and publishes only validated owner revisions", async (t) => {
  const db = await createDatabase(t, migrations.filter((file) => file < practicalInfoMigration));
  const owner = asRole(db, "authenticated", ownerA);
  const otherOwner = asRole(db, "authenticated", ownerB);
  const visitor = asRole(db, "anon");
  const formulaId = "00000000-0000-4000-8000-000000000406";
  const publish = (expected) => owner("select public.publish_menu($1,$2)", [restaurantA, expected]);
  const readDraft = async (query) => (await query(
    "select practical_info from public.restaurants where id = $1", [restaurantA],
  )).rows;
  const save = (query, expected, info) => query(
    "select public.save_practical_info($1,$2,$3::jsonb)::text as revision",
    [restaurantA, expected, JSON.stringify(info)],
  );
  const empty = { address: null, phone: null, website: null, timezone: null, days: [] };
  const monday = {
    day: 1, state: "open", slots: [
      { start: "12:00", end: "14:00", overnight: false },
      { start: "19:00", end: "22:00", overnight: false },
    ],
  };
  const sunday = { day: 7, state: "open", slots: [{ start: "20:00", end: "01:00", overnight: true }] };
  const practicalInfo = {
    address: "12 rue du Parc\n75000 Paris", phone: "+33 1 23 45 67 89",
    website: "https://restaurant.example/visite", timezone: "Europe/Paris",
    days: [monday, { day: 3, state: "closed", slots: [] }, sunday],
  };

  await owner("select public.save_catalogue_dish($1,$2,$3,$4,'Risotto','Champignons',null,true,true,null)",
    [restaurantA, categoryA, dishA, await revision(owner)]);
  await owner("select public.save_set_menu($1,null,$2,$3,'Formule midi','Entrée + plat',1900)",
    [restaurantA, await revision(owner), formulaId]);
  const text = (await ownerTranslations(owner)).find(({ item_id, field }) => item_id === dishA && field === "name");
  await updateTranslation(owner, text, "save", "Mushroom risotto");
  await publish(await revision(owner));
  await owner("select public.update_dish_price($1,$2,1400,1500)", [restaurantA, dishA]);
  await owner("select public.update_dish_availability($1,$2,true,false)", [restaurantA, dishA]);
  const originalFrench = await publishedMenu(visitor);
  const originalEnglish = await publishedMenuEnglish(visitor);
  const originalRevision = await revision(owner);

  await db.exec(await readFile(new URL(practicalInfoMigration, migrationDirectory), "utf8"));
  assert.equal(await revision(owner), originalRevision);
  assert.deepEqual(await publishedMenu(visitor), { ...originalFrench, practical_info: empty });
  assert.deepEqual(await publishedMenuEnglish(visitor), { ...originalEnglish, practical_info: empty });
  assert.equal(await publishedMenuEnglish(visitor, "atelier-du-quai"), null);
  assert.deepEqual(await readDraft(owner), [{ practical_info: empty }]);
  assert.deepEqual(await readDraft(otherOwner), []);
  await assert.rejects(() => readDraft(visitor), { code: "42501" });
  await assert.rejects(() => save(otherOwner, originalRevision, practicalInfo), { code: "42501" });
  await assert.rejects(() => save(visitor, originalRevision, practicalInfo), { code: "42501" });
  await assert.rejects(() => owner("update public.restaurants set practical_info = '{}' where id = $1", [restaurantA]),
    { code: "42501" });

  const overlapping = { ...monday, slots: [{ start: "00:45", end: "02:00", overnight: false }] };
  const sameDayOverlap = { ...monday, slots: [...monday.slots, { start: "13:00", end: "15:00", overnight: false }] };
  for (const bad of [
    { ...practicalInfo, website: "http://restaurant.example" },
    { ...practicalInfo, website: "https://contact@restaurant.example" },
    { ...practicalInfo, website: "https://127.0.0.999" },
    { ...practicalInfo, phone: "01 02 03 04 poste 123" },
    { ...practicalInfo, timezone: "Not/A_Zone" },
    { ...practicalInfo, timezone: null },
    { ...practicalInfo, days: [monday, monday] },
    { ...practicalInfo, days: [sameDayOverlap] },
    { ...practicalInfo, days: [overlapping, sunday] },
    { ...practicalInfo, days: [{ ...sunday, slots: [{ start: "20:00", end: "21:00", overnight: true }] }] },
  ]) {
    await assert.rejects(() => save(owner, originalRevision, bad), { code: "22023" });
  }
  assert.equal(await revision(owner), originalRevision);
  assert.deepEqual(await readDraft(owner), [{ practical_info: empty }]);

  const unordered = { ...practicalInfo, days: [sunday, practicalInfo.days[1], { ...monday, slots: monday.slots.toReversed() }] };
  const { rows: [{ revision: saved }] } = await save(owner, originalRevision, unordered);
  assert.equal(BigInt(saved), BigInt(originalRevision) + 1n);
  assert.deepEqual(await readDraft(owner), [{ practical_info: practicalInfo }]);
  assert.equal((await save(owner, originalRevision, practicalInfo)).rows[0].revision, saved);
  await assert.rejects(() => save(owner, originalRevision, { ...practicalInfo, address: "Adresse obsolète" }), { code: "40001" });
  await assert.rejects(() => publish(originalRevision), { code: "40001" });
  assert.deepEqual((await publishedMenu(visitor)).practical_info, empty);
  assert.deepEqual((await publishedMenuEnglish(visitor)).practical_info, empty);

  await publish(saved);
  const publicFrench = await publishedMenu(visitor);
  const publicEnglish = await publishedMenuEnglish(visitor);
  assert.deepEqual(publicFrench.practical_info, practicalInfo);
  assert.deepEqual(publicEnglish.practical_info, practicalInfo);
  assert.deepEqual(publicEnglish.translations, originalEnglish.translations);
  assert.deepEqual(publicFrench.categories, originalFrench.categories);
  assert.deepEqual(publicFrench.set_menus, originalFrench.set_menus);
  assert.equal(publicFrench.slug, originalFrench.slug);

  const { rows: [{ revision: removed }] } = await save(owner, saved, empty);
  assert.deepEqual((await publishedMenu(visitor)).practical_info, practicalInfo);
  await publish(removed);
  assert.deepEqual((await publishedMenu(visitor)).practical_info, empty);
  assert.deepEqual((await publishedMenuEnglish(visitor)).practical_info, empty);
});

test("photo migration preserves menus and authorizes only private drafts and visible active photos", async (t) => {
  const db = await createDatabase(t, migrations.filter((file) => file < photoMigration));
  const owner = asRole(db, "authenticated", ownerA);
  const other = asRole(db, "authenticated", ownerB);
  const visitor = asRole(db, "anon");
  const service = asRole(db, "service_role");
  const publish = (expected) => owner("select public.publish_menu($1,$2)", [restaurantA, expected]);
  const initializePracticalInfo = {
    address: "12 rue du Parc", phone: null, website: null, timezone: null, days: [],
  };
  await owner("select public.save_practical_info($1,$2,$3::jsonb)",
    [restaurantA, await revision(owner), JSON.stringify(initializePracticalInfo)]);
  const originalRevision = await revision(owner);
  await publish(originalRevision);
  const originalEnglish = await publishedMenuEnglish(visitor);

  await db.exec(await readFile(new URL(photoMigration, migrationDirectory), "utf8"));
  const initialEnglish = await publishedMenuEnglish(visitor);
  assert.equal(await revision(owner), originalRevision);
  assert.deepEqual(initialEnglish, {
    ...originalEnglish, photo: null,
    categories: originalEnglish.categories.map((category) => ({
      ...category, dishes: category.dishes.map((dish) => ({ ...dish, photo: null })),
    })),
  });
  const bucket = await db.query("select public, allowed_mime_types from storage.buckets where id = 'menu-photos'");
  assert.deepEqual(bucket.rows, [{ public: false, allowed_mime_types: ["image/webp"] }]);

  const photo = (alt_fr, alt_en) => ({ id: randomUUID(), width: 320, height: 240, alt_fr, alt_en });
  const restaurantPhoto = photo("Salle donnant sur le parc", "Dining room overlooking the park");
  const dishPhoto = photo("Risotto en assiette", "Plated risotto");
  const replacement = photo(null, null);
  for (const { id } of [restaurantPhoto, dishPhoto, replacement]) {
    await db.query("insert into storage.objects (bucket_id,name) values ('menu-photos',$1)", [`${id}.webp`]);
  }
  const draft = async (query) => (await query("select public.read_draft_photos($1) as value", [restaurantA])).rows[0].value;
  const visible = async (id, slug = "table-du-parc") => (await visitor(
    "select public.can_read_public_photo($1,$2) as value", [slug, id],
  )).rows[0].value;
  const mutate = async (query, expected, action, target, data, subject = ownerA) => (await query(
    "select public.set_menu_photo($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)::text as revision",
    [subject, restaurantA, target, expected, action, data?.id ?? null, data?.width ?? null,
      data?.height ?? null, data?.alt_fr ?? null, data?.alt_en ?? null],
  )).rows[0].revision;

  assert.deepEqual(await draft(owner), { restaurant: null, dishes: {} });
  await assert.rejects(() => draft(other), { code: "42501" });
  await assert.rejects(() => draft(visitor), { code: "42501" });
  await assert.rejects(() => mutate(owner, originalRevision, "upload", null, restaurantPhoto), { code: "42501" });
  await assert.rejects(() => mutate(service, originalRevision, "upload", null, restaurantPhoto, ownerB), { code: "42501" });
  assert.equal(await visible(restaurantPhoto.id), false);
  assert.deepEqual((await owner("select name from storage.objects where bucket_id = 'menu-photos'")).rows, []);
  assert.deepEqual((await visitor("select name from storage.objects where bucket_id = 'menu-photos'")).rows, []);

  const first = await mutate(service, originalRevision, "upload", null, restaurantPhoto);
  assert.equal(BigInt(first), BigInt(originalRevision) + 1n);
  await assert.rejects(() => mutate(service, originalRevision, "upload", dishA, dishPhoto), { code: "40001" });
  const second = await mutate(service, first, "upload", dishA, dishPhoto);
  assert.deepEqual(await draft(owner), { restaurant: restaurantPhoto, dishes: { [dishA]: dishPhoto } });
  assert.equal(await visible(restaurantPhoto.id), false);
  assert.equal(await visible(dishPhoto.id), false);
  assert.equal((await publishedMenu(visitor)).photo, null);
  await publish(second);
  assert.equal(await visible(restaurantPhoto.id), true);
  assert.equal(await visible(dishPhoto.id), true);
  assert.equal(await visible(dishPhoto.id, "atelier-du-quai"), false);
  const findDish = (menu) => menu.categories.flatMap(({ dishes }) => dishes).find(({ id }) => id === dishA);
  const published = await publishedMenuEnglish(visitor);
  assert.deepEqual(published.photo, restaurantPhoto);
  assert.deepEqual(findDish(published).photo, dishPhoto);
  assert.deepEqual(published.practical_info, initializePracticalInfo);

  await owner("select public.update_sold_out_visibility($1,true,false)", [restaurantA]);
  await owner("select public.update_dish_availability($1,$2,true,false)", [restaurantA, dishA]);
  assert.equal(await visible(dishPhoto.id), false);
  assert.equal(await visible(restaurantPhoto.id), true);
  await owner("select public.update_dish_availability($1,$2,false,true)", [restaurantA, dishA]);

  const described = { ...dishPhoto, alt_fr: "Risotto garni de champignons", alt_en: "Mushroom risotto" };
  const third = await mutate(service, second, "describe", dishA, described);
  assert.deepEqual((await draft(owner)).dishes[dishA], described);
  assert.deepEqual(findDish(await publishedMenuEnglish(visitor)).photo, dishPhoto);
  await publish(third);
  assert.deepEqual(findDish(await publishedMenuEnglish(visitor)).photo, described);
  const fourth = await mutate(service, third, "upload", dishA, replacement);
  const fifth = await mutate(service, fourth, "remove", null, restaurantPhoto);
  assert.equal(await visible(dishPhoto.id), true);
  assert.equal(await visible(replacement.id), false);
  assert.equal(await visible(restaurantPhoto.id), true);
  await publish(fifth);
  assert.equal(await visible(dishPhoto.id), false);
  assert.equal(await visible(replacement.id), true);
  assert.equal(await visible(restaurantPhoto.id), false);
  assert.equal((await publishedMenu(visitor)).photo, null);
  assert.deepEqual(findDish(await publishedMenu(visitor)).photo, replacement);
});
