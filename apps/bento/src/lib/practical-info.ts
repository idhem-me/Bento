export type OpeningSlot = { start: string; end: string; overnight: boolean };

export type OpeningDay = {
  day: number;
  state: "closed" | "open";
  slots: OpeningSlot[];
};

export type PracticalInfo = {
  address: string | null;
  phone: string | null;
  website: string | null;
  timezone: string | null;
  days: OpeningDay[];
};

export const emptyPracticalInfo: PracticalInfo = { address: null, phone: null, website: null, timezone: null, days: [] };

export function hasPracticalInfo(info: PracticalInfo | undefined): info is PracticalInfo {
  return Boolean(info && (info.address || info.phone || info.website || info.days.length > 0));
}
