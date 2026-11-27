export type TranslationIntent = "save" | "confirm" | "regenerate";

export type MenuTranslation = {
  id: string;
  kind: "category" | "dish" | "set_menu";
  item_id: string;
  item_name: string;
  field: "name" | "description";
  source: string;
  english: string | null;
  status: "pending" | "automatic" | "edited" | "needs_review" | "failed" | "quota";
  is_draft: boolean;
  is_published: boolean;
  revision: number;
  processing: boolean;
  needs_review: boolean;
};

export type TranslationState = {
  saveCount: number;
  success?: TranslationIntent;
  problem?: "invalid" | "stale" | "unknown" | "denied" | "signIn" | "manualMode";
};

export function translationsPath(restaurantId: string) {
  return `/manage/${restaurantId}/translations`;
}

export function translationLength(field: MenuTranslation["field"]) {
  return field === "name" ? 320 : 8000;
}

export const translationText = {
  fr: {
    title: "Traductions",
    unavailable: "Traductions indisponibles",
    intro: "Corrigez les textes anglais en regard de leur source française.",
    manualIntro: "Saisissez les textes anglais. Sur la carte en anglais, les champs non traduits restent affichés en français.",
    manualMissing: "À traduire manuellement",
    manualEntered: "Anglais renseigné",
    manualMode: "La traduction automatique est désactivée. Saisissez le texte anglais pour le publier.",
    empty: "Ajoutez une catégorie, un plat ou une formule dans le catalogue pour gérer sa traduction.",
    refresh: "Actualiser les statuts",
    fieldTitles: {
      category: { name: "Nom de catégorie", description: "Description de la catégorie" },
      dish: { name: "Nom du plat", description: "Description du plat" },
      set_menu: { name: "Nom de la formule", description: "Composition de la formule" },
    },
    source: "Source française",
    english: "Texte anglais",
    published: "En ligne",
    draft: "Brouillon",
    liveHint: "Les corrections de cette version s’affichent aussitôt en ligne.",
    draftHint: "Les corrections apparaîtront après publication de cette version.",
    pending: "En cours",
    automatic: "Automatique",
    edited: "Corrigée",
    needs_review: "À revoir",
    failed: "Échec",
    quota: "Quota atteint",
    replacing: "Nouvelle traduction en cours. Le texte anglais reste disponible pendant le traitement.",
    save: "Enregistrer la correction",
    confirm: "Confirmer le texte anglais",
    regenerate: "Demander une nouvelle traduction",
    retry: "Relancer la traduction",
    saved: "Correction enregistrée.",
    confirmed: "Texte anglais confirmé.",
    requested: "Nouvelle traduction demandée.",
    invalid: "Saisissez un texte anglais d’au plus {limit} caractères.",
    stale: "Cette traduction a changé. Rechargez la page pour vérifier le texte actuel.",
    unknown: "La modification n’a pas pu être confirmée. Rechargez la page pour vérifier son état.",
    signIn: "Reconnectez-vous pour enregistrer la traduction.",
    keepInput: "Copiez votre saisie pour la conserver avant de recharger la page.",
  },
  en: {
    title: "Translations",
    unavailable: "Translations unavailable",
    intro: "Review the French source alongside each English translation.",
    manualIntro: "Enter the English text. Fields without a translation appear in French on the English menu.",
    manualMissing: "Translate manually",
    manualEntered: "English text entered",
    manualMode: "Automatic translation is turned off. Enter the English text to publish it.",
    empty: "Add a category, dish or set menu in the catalogue to manage its translation.",
    refresh: "Refresh statuses",
    fieldTitles: {
      category: { name: "Category name", description: "Category description" },
      dish: { name: "Dish name", description: "Dish description" },
      set_menu: { name: "Set menu name", description: "Set menu description" },
    },
    source: "French source",
    english: "English text",
    published: "Published",
    draft: "Draft",
    liveHint: "Corrections to this version appear on the public menu immediately.",
    draftHint: "Corrections appear on the public menu when you publish this version.",
    pending: "Translating",
    automatic: "Automatic",
    edited: "Edited",
    needs_review: "Needs review",
    failed: "Failed",
    quota: "Quota reached",
    replacing: "A new translation is in progress. The current English text stays available in the meantime.",
    save: "Save correction",
    confirm: "Confirm English text",
    regenerate: "Request a new translation",
    retry: "Retry translation",
    saved: "Correction saved.",
    confirmed: "English text confirmed.",
    requested: "New translation requested.",
    invalid: "Enter English text up to {limit} characters long.",
    stale: "This translation has changed. Reload the page to check the current text.",
    unknown: "The change could not be confirmed. Reload the page to check its status.",
    signIn: "Sign in again to save the translation.",
    keepInput: "Copy your changes to keep them before reloading the page.",
  },
} as const;
