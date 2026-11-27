import type { OpeningDay, OpeningSlot, PracticalInfo } from "./practical-info";

export const maxDailySlots = 8;
export const weekdays = [1, 2, 3, 4, 5, 6, 7] as const;

type DayField = `day${(typeof weekdays)[number]}`;
export type InformationField = "address" | "phone" | "website" | "timezone" | "days" | DayField;
export type InformationError = "address" | "phone" | "website" | "timezone" | "hours" | "overlap" | "invalid";
export type InformationState = {
  revision: number;
  saved?: true;
  problem?: "invalid" | "stale" | "unknown" | "denied" | "signIn";
  field?: InformationField;
  error?: InformationError;
};

export function informationPath(restaurantId: string) {
  return `/manage/${restaurantId}/information`;
}

export function dayField(day: number): DayField {
  return `day${day}` as DayField;
}

export function informationField(value: string): InformationField | undefined {
  if (value === "address" || value === "phone" || value === "website" || value === "timezone" || value === "days") {
    return value;
  }
  return /^day[1-7]$/.test(value) ? value as DayField : undefined;
}

const timePattern = /^([01][0-9]|2[0-3]):[0-5][0-9]$/;
const dayMinutes = 24 * 60;
const weekMinutes = 7 * dayMinutes;

function minutes(value: string) {
  return Number(value.slice(0, 2)) * 60 + Number(value.slice(3));
}

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function textValue(value: unknown) {
  return typeof value === "string" ? value.trim() || null : value === null ? null : undefined;
}

function secureWebsite(value: string) {
  if (!/^https:\/\/[^/?#]/i.test(value) || /[\s\\\p{Cc}]/u.test(value)) return null;
  try {
    const url = new URL(value);
    if (url.username || url.password || url.href.length > 2048) return null;
    return url.href;
  } catch {
    return null;
  }
}

function isTimeZone(value: string) {
  if (value !== "UTC" && !/^[A-Za-z_]+(?:\/[A-Za-z0-9_+-]+)+$/.test(value)) return false;
  try {
    new Intl.DateTimeFormat("en", { timeZone: value });
    return true;
  } catch {
    return false;
  }
}

function invalid(error: InformationError, field?: InformationField) {
  return { error, field };
}

export function validateInformation(input: unknown): { information: PracticalInfo } | ReturnType<typeof invalid> {
  if (!record(input)) return invalid("invalid");
  const address = textValue(input.address);
  const phone = textValue(input.phone);
  const website = textValue(input.website);
  const timezone = textValue(input.timezone);
  if (address === undefined || (address && ([...address].length > 500 || /\p{Cc}/u.test(address.replace(/[\r\n\t]/g, ""))))) {
    return invalid("address", "address");
  }
  if (phone === undefined || (phone && (phone.length > 40 || !/^\+?[0-9 .()\-]+$/.test(phone) ||
    !/^[0-9]{7,15}$/.test(phone.replace(/\D/g, ""))))) return invalid("phone", "phone");
  const normalizedWebsite = website ? secureWebsite(website) : null;
  if (website === undefined || (website && (website.length > 2048 || !normalizedWebsite))) {
    return invalid("website", "website");
  }
  if (!Array.isArray(input.days) || input.days.length > weekdays.length) return invalid("invalid", "days");
  if (timezone === undefined || (timezone && !isTimeZone(timezone)) || (input.days.length > 0 && !timezone)) {
    return invalid("timezone", "timezone");
  }

  const days: OpeningDay[] = [];
  const seen = new Set<number>();
  const ranges: { day: number; from: number; to: number }[] = [];
  for (const entry of input.days) {
    if (!record(entry) || typeof entry.day !== "number" || !Number.isInteger(entry.day) || entry.day < 1 || entry.day > 7 ||
      seen.has(entry.day)) return invalid("invalid", "days");
    const { day, state } = entry;
    seen.add(day);
    if (!Array.isArray(entry.slots) || (state !== "open" && state !== "closed") ||
      (state === "closed" ? entry.slots.length !== 0 : entry.slots.length < 1 || entry.slots.length > maxDailySlots)) {
      return invalid("hours", dayField(day));
    }
    const slots: OpeningSlot[] = [];
    for (const slot of entry.slots) {
      if (!record(slot) || typeof slot.start !== "string" || !timePattern.test(slot.start) ||
        typeof slot.end !== "string" || !timePattern.test(slot.end) || typeof slot.overnight !== "boolean" ||
        (slot.overnight ? slot.end >= slot.start : slot.end <= slot.start)) return invalid("hours", dayField(day));

      const { start, end, overnight } = slot;
      slots.push({ start, end, overnight });
      const dayStart = (day - 1) * dayMinutes;
      const from = dayStart + minutes(start);
      const to = dayStart + minutes(end) + (overnight ? dayMinutes : 0);
      ranges.push({ day, from, to: Math.min(to, weekMinutes) });
      if (to > weekMinutes) ranges.push({ day, from: 0, to: to - weekMinutes });
    }
    days.push({ day, state, slots });
  }
  ranges.sort((a, b) => a.from - b.from);
  for (let i = 1; i < ranges.length; i++) {
    if (ranges[i].from < ranges[i - 1].to) return invalid("overlap", dayField(ranges[i].day));
  }

  return { information: { address, phone, website: normalizedWebsite, timezone, days } };
}

export const informationText = {
  fr: {
    title: "Informations du restaurant",
    intro: "Ces informations sont facultatives. Enregistrez-les dans le brouillon, puis publiez la carte pour les afficher.",
    back: "Retour à la gestion",
    unavailable: "Informations indisponibles",
    contact: "Coordonnées",
    address: "Adresse",
    phone: "Téléphone",
    website: "Site web",
    hours: "Horaires hebdomadaires",
    timezone: "Fuseau horaire",
    timezoneMissing: "Choisir un fuseau horaire",
    dayState: "État du jour",
    unset: "Non renseigné",
    closed: "Fermé",
    open: "Créneaux d’ouverture",
    start: "Début",
    end: "Fin",
    overnight: "Se termine le lendemain",
    add: "Ajouter un créneau",
    remove: "Retirer le créneau",
    slot: "Créneau",
    save: "Enregistrer le brouillon",
    saved: "Informations enregistrées dans le brouillon.",
    stale: "Le brouillon a changé. Rechargez la page pour voir les dernières informations avant de réessayer.",
    unknown: "L’enregistrement n’a pas pu être confirmé. Rechargez la page pour vérifier son état.",
    signIn: "Reconnectez-vous pour enregistrer les informations.",
    keepInput: "Copiez les informations modifiées si vous souhaitez les conserver avant de recharger.",
    hoursHint: "Indiquez vos horaires locaux. Ajoutez un créneau pour chaque service. Un créneau qui dépasse minuit reste valable le lendemain jusqu’à sa fin, même si ce jour est indiqué fermé.",
    errors: {
      address: "Saisissez une adresse de 500 caractères maximum.",
      phone: "Saisissez un numéro de 7 à 15 chiffres. Le signe + en tête et les séparateurs usuels sont acceptés.",
      website: "Saisissez une adresse web complète qui commence par https://.",
      timezone: "Choisissez le fuseau horaire du restaurant pour enregistrer des horaires.",
      hours: "Renseignez un début et une fin distincts. Si la fin est après minuit, cochez « Se termine le lendemain ».",
      overlap: "Les créneaux ne doivent pas se chevaucher, même après minuit.",
      invalid: "Vérifiez les informations saisies.",
    },
    weekdays: ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"],
  },
  en: {
    title: "Restaurant information",
    intro: "These details are optional. Save them to your draft, then publish your menu to display them.",
    back: "Back to management",
    unavailable: "Restaurant information unavailable",
    contact: "Contact details",
    address: "Address",
    phone: "Phone",
    website: "Website",
    hours: "Weekly opening hours",
    timezone: "Time zone",
    timezoneMissing: "Choose a time zone",
    dayState: "Day status",
    unset: "Not provided",
    closed: "Closed",
    open: "Opening times",
    start: "Start",
    end: "End",
    overnight: "Ends the next day",
    add: "Add an opening time",
    remove: "Remove opening time",
    slot: "Opening time",
    save: "Save draft",
    saved: "Restaurant information saved to the draft.",
    stale: "The draft has changed. Reload to see the latest information before trying again.",
    unknown: "The save could not be confirmed. Reload to check what was saved.",
    signIn: "Sign in again to save this information.",
    keepInput: "Copy your changes if you want to keep them before reloading.",
    hoursHint: "Enter local times. Add an opening time for each service. A time that runs past midnight continues until its end even if the next day is marked closed.",
    errors: {
      address: "Enter an address up to 500 characters long.",
      phone: "Enter a phone number with 7 to 15 digits. A leading + and common separators are allowed.",
      website: "Enter a complete website address that starts with https://.",
      timezone: "Choose the restaurant’s time zone to save opening hours.",
      hours: "Enter different start and end times. If the opening runs past midnight, select ‘Ends the next day’.",
      overlap: "Opening times must not overlap, including after midnight.",
      invalid: "Check the information you entered.",
    },
    weekdays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
  },
} as const;
