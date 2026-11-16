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
