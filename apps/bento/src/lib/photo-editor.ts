export const photoAltLimit = 200;

export type PhotoTarget = {
  restaurantId: string;
  dishId: string | null;
  revision: number;
  href: string;
};

export type PhotoState = {
  saved?: "photo" | "remove";
  problem?: "size" | "file" | "alt_fr" | "alt_en" | "offline" | "stale" | "denied" | "signIn" | "unknown";
};

export const photoCopy = {
  fr: {
    restaurant: "Photo du restaurant", dish: "Photo du plat", file: "Fichier photo",
    format: "JPEG, PNG ou WebP · 5 Mio et 20 mégapixels maximum.",
    replace: "Pour remplacer la photo, choisissez un nouveau fichier.",
    altFr: "Texte alternatif en français", altEn: "Texte alternatif en anglais",
    altHint: "Décrivez ce que la photo apporte à la carte. Laissez ces champs vides si elle est décorative.",
    save: "Enregistrer la photo", remove: "Retirer la photo", saving: "Enregistrement…",
    saved: "Photo enregistrée dans le brouillon.", removed: "Photo retirée du brouillon.",
    unreadable: "La photo du brouillon ne peut pas s’afficher.",
    unavailable: "La gestion des photos est temporairement indisponible.",
    problems: {
      size: "Choisissez un fichier de 5 Mio maximum.",
      file: "Choisissez une photo JPEG, PNG ou WebP valide, de 20 mégapixels maximum.",
      alt_fr: "Limitez le texte alternatif français à 200 caractères.",
      alt_en: "Limitez le texte alternatif anglais à 200 caractères.",
      offline: "La photo n’a pas pu être enregistrée. Réessayez.",
      stale: "Le brouillon a changé. Rechargez la page avant de modifier la photo.",
      denied: "Vous ne pouvez pas modifier cette photo.",
      signIn: "Reconnectez-vous pour modifier la photo.",
      unknown: "La modification n’a pas pu être confirmée. Rechargez la page pour vérifier le brouillon.",
    },
  },
  en: {
    restaurant: "Restaurant photo", dish: "Dish photo", file: "Photo file",
    format: "JPEG, PNG or WebP · Up to 5 MiB and 20 megapixels.",
    replace: "Choose a new file to replace the photo.",
    altFr: "French alternative text", altEn: "English alternative text",
    altHint: "Describe what the photo adds to the menu. Leave these fields blank if it is decorative.",
    save: "Save photo", remove: "Remove photo", saving: "Saving…",
    saved: "Photo saved to the draft.", removed: "Photo removed from the draft.",
    unreadable: "The draft photo could not be displayed.",
    unavailable: "Photo management is temporarily unavailable.",
    problems: {
      size: "Choose a file up to 5 MiB.",
      file: "Choose a valid JPEG, PNG or WebP photo up to 20 megapixels.",
      alt_fr: "Use up to 200 characters for the French alternative text.",
      alt_en: "Use up to 200 characters for the English alternative text.",
      offline: "The photo could not be saved. Try again.",
      stale: "The draft changed. Reload this page before editing the photo.",
      denied: "You cannot edit this photo.",
      signIn: "Sign in again to edit the photo.",
      unknown: "The change could not be confirmed. Reload this page to check the draft.",
    },
  },
} as const;
