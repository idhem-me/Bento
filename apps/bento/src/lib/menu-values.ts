import type { Locale } from "./locale";

export const slugPattern = /^(?=.{1,80}$)[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function manageReturnPath(value: unknown): string {
  if (typeof value !== "string") return "/manage";
  const match = /^\/manage\/([^/]+)(?:\/(?:preview|service|catalogue|translations|information))?$/.exec(value);
  return match && uuidPattern.test(match[1]) ? value : "/manage";
}

export function parseEuroPrice(value: string, locale: Locale): number | null {
  const price = value.trim();
  const pattern = locale === "fr" ? /^(\d{1,8})(?:[,.](\d{1,2}))?$/ : /^(\d{1,8})(?:\.(\d{1,2}))?$/;
  const match = pattern.exec(price);
  if (!match) return null;
  const cents = Number(match[1]) * 100 + Number((match[2] ?? "").padEnd(2, "0"));
  return cents <= 2_147_483_647 ? cents : null;
}

export function editEuroPrice(cents: number, locale: Locale): string {
  return new Intl.NumberFormat(locale === "fr" ? "fr-FR" : "en-IE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    useGrouping: false,
  }).format(cents / 100);
}

export function formatEuroPrice(cents: number, locale: Locale): string {
  return new Intl.NumberFormat(locale === "fr" ? "fr-FR" : "en-IE", {
    style: "currency",
    currency: "EUR",
  }).format(cents / 100);
}

export function restaurantSlug(name: string, nonce: string): string {
  const prefix = name.normalize("NFKD").replace(/\p{Mark}/gu, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+/, "").slice(0, 45).replace(/-+$/, "");
  return `${prefix || "carte"}-${nonce.replace(/-/g, "").toLowerCase()}`;
}
