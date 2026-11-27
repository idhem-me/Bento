import { randomUUID } from "node:crypto";
import Link from "next/link";
import { notFound } from "next/navigation";
import { archiveCatalogue, saveCatalogue } from "@/app/actions";
import { ArchiveForm, CatalogueForm } from "@/components/catalogue-form";
import { DraftPhotoEditor } from "@/components/draft-photo-editor";
import { Notice, Shell } from "@/components/shell";
import { catalogueItemPath, type CatalogueTarget } from "@/lib/catalogue";
import { catalogueText, formulaText, isLocale, serviceText, text } from "@/lib/locale";
import { uuidPattern } from "@/lib/menu-values";
import { loadPrivateDraft } from "@/lib/private-draft";

export const dynamic = "force-dynamic";

export default async function CatalogueEditor({ params }: {
  params: Promise<{ locale: string; restaurantId: string; item: string[] }>;
}) {
  const { locale, restaurantId, item } = await params;
  if (!isLocale(locale) || !uuidPattern.test(restaurantId)) notFound();
  const [kind, second, third] = item;
  const isCategory = kind === "category" && item.length === 2;
  const isDish = kind === "dish" && item.length === 3 && uuidPattern.test(second);
  const isFormula = kind === "formula" && item.length === 2;
  const id = isDish ? third : second;
  if ((!isCategory && !isDish && !isFormula) || (id !== "new" && !uuidPattern.test(id))) notFound();

  const common = text[locale];
  const copy = catalogueText[locale];
  const base = `/manage/${restaurantId}`;
  const path = `${base}/catalogue`;
  const href = `/${locale}${path}`;
  const result = await loadPrivateDraft(locale, restaurantId, "catalogue");
  if (!result.draft) return <Shell locale={locale} path={path} showManage>
    <Notice title={common.missingDraft} message={common[result.problem]} locale={locale}
      href={result.problem === "offline" ? href : undefined} />
  </Shell>;

  const { categories, restaurant, set_menus: formulas } = result.draft;
  const creating = id === "new";
  const category = categories.find((entry) => entry.id === second);
  const dish = isDish ? category?.dishes.find((entry) => entry.id === id) : undefined;
  const formula = isFormula ? formulas.find((entry) => entry.id === id) : undefined;
  const entry = isDish ? dish : isFormula ? formula : category;
  if ((isDish && !category) || (!creating && !entry)) {
    return <Shell locale={locale} path={path} showManage>
      <Notice title={common.missingDraft} message={copy.itemMissing} locale={locale} />
      <div><Link className="link" href={href}>{copy.back}</Link></div>
    </Shell>;
  }

  const target: CatalogueTarget = {
    restaurant: restaurant.id, revision: restaurant.draft_revision,
    itemId: creating ? null : id, requestId: creating ? randomUUID() : null,
    ...(isDish ? { kind: "dish", category: second } : { kind: isFormula ? "formula" : "category" }),
  };
  const itemPath = catalogueItemPath(target);
  const reload = `/${locale}${itemPath}`;
  const formulaCopy = formulaText[locale];
  const [addLabel, editLabel] = {
    category: [copy.newCategory, copy.editCategory],
    dish: [copy.newDish, copy.editDish],
    formula: [formulaCopy.add, formulaCopy.edit],
  }[target.kind];
  const title = creating ? addLabel : editLabel;
  return (
    <Shell locale={locale} path={itemPath} showManage>
      <section className="surface stack">
        <div className="row">
          <Link className="link" href={href}>{copy.back}</Link>
          {isDish && !creating ? <Link className="link" href={`/${locale}${base}/service`}>{serviceText[locale].title}</Link> : null}
        </div>
        <h1 className="page-heading">{title}</h1>
        {isDish && category ? <p lang="fr">{category.name}</p> : null}
        <CatalogueForm action={saveCatalogue.bind(null, locale, target)} locale={locale} creating={creating} reload={reload}
          control={isCategory ? { kind: "category", name: category?.name ?? "" } : isFormula ? {
            kind: "formula", name: formula?.name ?? "", description: formula?.description ?? "", price: formula?.price_cents ?? null,
          } : {
            kind: "dish", name: dish?.name ?? "", description: dish?.description ?? "",
            vegetarian: dish?.is_vegetarian ?? false, vegan: dish?.is_vegan ?? false,
          }} />
      </section>
      {dish ? <DraftPhotoEditor locale={locale} target={{ restaurantId, dishId: dish.id, revision: restaurant.draft_revision, href: reload }}
        signIn={`/${locale}/manage?resume=${encodeURIComponent(itemPath)}`} /> : null}
      {!creating ? <ArchiveForm action={archiveCatalogue.bind(null, locale, target)} locale={locale}
        kind={target.kind} reload={reload} /> : null}
    </Shell>
  );
}
