import assert from "node:assert/strict";
import { test } from "node:test";
import { editEuroPrice, manageReturnPath, parseEuroPrice, restaurantSlug, slugPattern } from "../src/lib/menu-values.ts";
import { publicMenuUrl } from "../src/lib/public-menu-url.ts";
import { recipeAccountOrigin, supabaseRecipeTarget } from "../src/lib/recipe-target.ts";

test("les prix EUR FR et EN sont convertis en centimes et rééditables", () => {
  assert.equal(parseEuroPrice(" 12,50 ", "fr"), 1250);
  assert.equal(parseEuroPrice("12.5", "en"), 1250);
  assert.equal(parseEuroPrice("0", "fr"), 0);
  assert.equal(parseEuroPrice("21474836,47", "fr"), 2_147_483_647);
  for (const locale of ["fr", "en"]) {
    for (const price of [0, 9, 1250, 2_147_483_647]) {
      assert.equal(parseEuroPrice(editEuroPrice(price, locale), locale), price);
    }
  }
});

test("les prix ambigus ou hors limites sont refusés", () => {
  for (const value of ["", "-2", "1e2", "12.345", "12 EUR", "21474836.48", "1 000,12"]) {
    assert.equal(parseEuroPrice(value, "fr"), null);
  }
  assert.equal(parseEuroPrice("12,50", "en"), null);
});

test("le suffixe de création produit un slug stable et compatible avec la base", () => {
  const nonce = "a4cc82cc-6b52-4eb9-bce4-88a171d7ee4a";
  assert.equal(restaurantSlug("L’Été du Parc", nonce), "l-ete-du-parc-a4cc82cc6b524eb9bce488a171d7ee4a");
  assert.match(restaurantSlug("🍲", nonce), slugPattern);
  assert.match(restaurantSlug("Terrasse ".repeat(20), nonce), slugPattern);
});

test("la reprise après connexion n'accepte que les écrans de gestion du brouillon", () => {
  const id = "a4cc82cc-6b52-4eb9-bce4-88a171d7ee4a";
  assert.equal(manageReturnPath(`/manage/${id}/preview`), `/manage/${id}/preview`);
  assert.equal(manageReturnPath(`/manage/${id}/service`), `/manage/${id}/service`);
  assert.equal(manageReturnPath(`/manage/${id}/catalogue`), `/manage/${id}/catalogue`);
  assert.equal(manageReturnPath(`/manage/${id}/information`), `/manage/${id}/information`);
  assert.equal(manageReturnPath(`/manage/${id}/information/extra`), "/manage");
  assert.equal(manageReturnPath("/manage/anything"), "/manage");
  assert.equal(manageReturnPath("//other.example"), "/manage");
  assert.equal(manageReturnPath(`/manage/${id}?redirect=elsewhere`), "/manage");
});

test("le lien public conserve le chemin de langue avec une origine HTTPS ou de recette locale", () => {
  const path = "/fr/menu/table-du-parc";
  assert.equal(publicMenuUrl(path, " https://restaurant.example/ "), `https://restaurant.example${path}`);
  assert.equal(publicMenuUrl(path, "http://127.0.0.1:43128"), `http://127.0.0.1:43128${path}`);
  assert.equal(publicMenuUrl(path, "http://localhost:43128"), `http://localhost:43128${path}`);
  assert.equal(publicMenuUrl(path, "http://[::1]:43128"), `http://[::1]:43128${path}`);
  for (const configured of [
    undefined, "", "http://restaurant.example", "https://user:pass@restaurant.example",
    "https://restaurant.example/path", "https://restaurant.example/?query=value", "https://restaurant.example#hash",
  ]) assert.equal(publicMenuUrl(path, configured), null);
});

test("Auth et Storage exigent la cible Supabase explicitement approuvée en recette hébergée", () => {
  const local = "http://127.0.0.1:55321";
  const hosted = "https://bentorecette.supabase.co";
  assert.equal(supabaseRecipeTarget(local, undefined), "local");
  assert.equal(supabaseRecipeTarget("http://localhost:55321/", ""), "local");
  assert.equal(supabaseRecipeTarget(hosted, ` ${hosted}/ `), "hosted");
  assert.equal(supabaseRecipeTarget(hosted, undefined), null);
  assert.equal(supabaseRecipeTarget(local, hosted), null);
  assert.equal(supabaseRecipeTarget("https://anotherproject.supabase.co", hosted), null);
  for (const invalid of [
    `${hosted}.example`,
    `${hosted}/rest/v1`,
    `${hosted}/?param=1`,
    `${hosted}:443`,
    "https://bentorecette.supabase.co@example.com",
    "http://bentorecette.supabase.co",
  ]) {
    assert.equal(supabaseRecipeTarget(invalid, hosted), null);
    assert.equal(supabaseRecipeTarget(invalid, invalid), null);
  }
});

test("les liens de compte hébergés exigent une origine HTTPS explicite", () => {
  const approved = publicMenuUrl("", "https://recette.example/");
  assert.equal(recipeAccountOrigin("http://127.0.0.1:43128", "local", null), "http://127.0.0.1:43128");
  assert.equal(recipeAccountOrigin(approved, "local", approved), null);
  assert.equal(recipeAccountOrigin(approved, null, approved), null);
  assert.equal(recipeAccountOrigin(approved, "hosted", null), null);
  assert.equal(recipeAccountOrigin("https://preview.example", "hosted", approved), null);
  assert.equal(recipeAccountOrigin("http://localhost:3100", "hosted", "http://localhost:3100"), null);
  const origin = recipeAccountOrigin(publicMenuUrl("", "https://recette.example"), "hosted", approved);
  assert.equal(origin, "https://recette.example");
});
