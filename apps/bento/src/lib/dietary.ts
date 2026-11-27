import type { Locale } from "./locale";

export const dietaryTags = ["vegetarian", "vegan"] as const;
export type DietaryTag = (typeof dietaryTags)[number];

export const dietaryText: Record<Locale, Record<DietaryTag, string>> = {
  fr: { vegetarian: "Végétarien", vegan: "Végétalien" },
  en: { vegetarian: "Vegetarian", vegan: "Vegan" },
};

export function hasDietaryTag(
  dish: { is_vegetarian: boolean; is_vegan: boolean }, tag: DietaryTag,
): boolean {
  return tag === "vegetarian" ? dish.is_vegetarian === true : dish.is_vegan === true;
}
