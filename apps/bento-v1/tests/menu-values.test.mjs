import assert from "node:assert/strict";
import { test } from "node:test";
import { editEuroPrice, manageReturnPath, parseEuroPrice, restaurantSlug, slugPattern } from "../src/lib/menu-values.ts";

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
  assert.equal(manageReturnPath("/manage/anything"), "/manage");
  assert.equal(manageReturnPath("//other.example"), "/manage");
  assert.equal(manageReturnPath(`/manage/${id}?redirect=elsewhere`), "/manage");
});
