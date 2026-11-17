import assert from "node:assert/strict";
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

async function createDatabase(t) {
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
  `);

  assert.ok(migrations.length > 0);
  for (const migration of migrations) {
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
  assert.deepEqual(Object.keys(first).sort(), ["categories", "name", "published_at", "slug"]);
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
