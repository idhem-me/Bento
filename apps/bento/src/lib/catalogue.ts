export type CatalogueTarget = { restaurant: string; revision: number; requestId: string | null; itemId: string | null } & (
  { kind: "category" | "formula" } | { kind: "dish"; category: string }
);

export function catalogueItemPath(target: CatalogueTarget) {
  const item = target.itemId ?? "new";
  const segment = target.kind === "dish" ? `dish/${target.category}` : target.kind;
  return `/manage/${target.restaurant}/catalogue/${segment}/${item}`;
}
