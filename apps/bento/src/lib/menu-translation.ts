import type { Locale } from "./locale";

type ItemKind = "category" | "dish" | "set_menu";
type TextField = "name" | "description";

export type MenuTranslations = Record<string, { english: string; needs_review: boolean }>;

export function menuText(locale: Locale, translations: MenuTranslations | undefined,
  kind: ItemKind, itemId: string, field: TextField, source: string) {
  const translation = locale === "en" ? translations?.[`${kind}:${itemId}:${field}`] : undefined;
  return {
    value: translation?.english ?? source,
    language: translation ? "en" : "fr",
    fallback: locale === "en" && !translation && Boolean(source),
    needsReview: translation?.needs_review ?? false,
    source,
  };
}
