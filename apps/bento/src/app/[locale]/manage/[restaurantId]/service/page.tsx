import Link from "next/link";
import { notFound } from "next/navigation";
import { updateService } from "@/app/actions";
import { ServiceForm } from "@/components/service-form";
import { Notice, Shell } from "@/components/shell";
import { catalogueText, isLocale, serviceText, text } from "@/lib/locale";
import { uuidPattern } from "@/lib/menu-values";
import { loadPrivateDraft } from "@/lib/private-draft";

export const dynamic = "force-dynamic";

export default async function ServicePage({ params }: { params: Promise<{ locale: string; restaurantId: string }> }) {
  const { locale, restaurantId } = await params;
  if (!isLocale(locale) || !uuidPattern.test(restaurantId)) notFound();
  const copy = serviceText[locale];
  const common = text[locale];
  const draftPath = `/manage/${restaurantId}`;
  const path = `${draftPath}/service`;
  const reload = `/${locale}${path}`;
  const result = await loadPrivateDraft(locale, restaurantId, "service");
  if (!result.draft) return <Shell locale={locale} path={path} showManage>
    <Notice title={common.missingDraft} message={common[result.problem]} locale={locale}
      href={result.problem === "offline" ? reload : undefined} />
  </Shell>;

  const { restaurant, categories } = result.draft;
  const liveDishIds = new Set(result.liveDishIds);
  const populated = categories.filter((category) => category.dishes.length > 0);
  return (
    <Shell locale={locale} path={path} showManage>
      <section className="surface stack">
        <h1 className="page-heading">{copy.title}</h1>
        <p lang="fr">{restaurant.name}</p>
        <p className="intro">{copy.intro}</p>
        <div className="row">
          <Link className="link" href={`/${locale}${draftPath}/catalogue`}>{catalogueText[locale].title}</Link>
          {restaurant.published_revision !== null ?
            <Link className="link" href={`/${locale}/menu/${restaurant.slug}`}>{common.open}</Link> : null}
        </div>
      </section>

      {populated.length === 0 ? <p className="notice">{copy.empty}</p> : null}
      {populated.map((category) => (
        <section className="stack" key={category.id} aria-labelledby={`category-${category.id}`}>
          <h2 id={`category-${category.id}`} lang="fr">{category.name}</h2>
          <ul className="list" role="list">
            {category.dishes.map((dish) => (
              <li key={dish.id}>
                <article className="surface stack" aria-labelledby={`dish-${dish.id}`}>
                  <div className="field">
                    <h3 id={`dish-${dish.id}`} lang="fr">{dish.name}</h3>
                    <p>{liveDishIds.has(dish.id) ? copy.live : copy.draft} · {dish.is_available ? copy.available : copy.soldOut}</p>
                  </div>
                  <div className="grid">
                    <ServiceForm locale={locale} reload={reload} control={{ kind: "price", current: dish.price_cents }}
                      action={updateService.bind(null, locale, {
                        restaurant: restaurant.id, kind: "price", dish: dish.id, current: dish.price_cents,
                      })} />
                    <ServiceForm locale={locale} reload={reload} control={{ kind: "availability", current: dish.is_available }}
                      action={updateService.bind(null, locale, {
                        restaurant: restaurant.id, kind: "availability", dish: dish.id, current: dish.is_available,
                      })} />
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <section className="surface">
        <ServiceForm locale={locale} reload={reload} control={{ kind: "visibility", current: restaurant.show_sold_out }}
          action={updateService.bind(null, locale, {
            restaurant: restaurant.id, kind: "visibility", current: restaurant.show_sold_out,
          })} />
      </section>
    </Shell>
  );
}
