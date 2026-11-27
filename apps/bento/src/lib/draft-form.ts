import type { Locale } from "./locale";
import { parseEuroPrice } from "./menu-values";

export type FieldName = "restaurantName" | "category" | "dish" | "formula" | "description" | "price";
export type Problem = "offline" | "configured" | "invalidCredentials" | "invalidLogin" | "emailNotConfirmed" |
  "invalidName" | "invalidDescription" | "invalidComposition" | "invalidPrice" | "stale" | "stalePublish" |
  "denied" | "unknownSave" | "unknownPublish" | "incomplete" |
  "invalidVisibility" | "staleService" | "unknownService";

export type FormState = { problem?: Problem; field?: FieldName; updated?: true };

export function getText(form: FormData, field: string): string {
  const value = form.get(field);
  return typeof value === "string" ? value.trim() : "";
}

export function validName(value: string): boolean {
  const length = [...value].length;
  return length >= 1 && length <= 160;
}

export function parseDraft(form: FormData, locale: Locale) {
  const restaurantName = getText(form, "restaurantName");
  const category = getText(form, "category");
  const dish = getText(form, "dish");
  const description = getText(form, "description");
  const price = parseEuroPrice(getText(form, "price"), locale);

  for (const [field, value] of [["restaurantName", restaurantName], ["category", category], ["dish", dish]] as const) {
    if (!validName(value)) return { ok: false, state: { problem: "invalidName", field } } as const;
  }

  if ([...description].length > 4000) {
    return { ok: false, state: { problem: "invalidDescription", field: "description" } } as const;
  }
  if (price === null) return { ok: false, state: { problem: "invalidPrice", field: "price" } } as const;
  return { ok: true, restaurantName, category, dish, description, price } as const;
}
