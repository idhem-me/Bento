import type { MenuContent as Menu } from "@/lib/menu";
import { formatEuroPrice } from "@/lib/menu-values";
import { text, type Locale } from "@/lib/locale";

export function MenuContent({ menu, locale, preview = false }: { menu: Menu; locale: Locale; preview?: boolean }) {
  return (
    <div className="stack">
      {locale === "en" ? <p className="notice">{text.en.frenchOnly}</p> : null}
      <div className="stack" lang="fr">
        {preview ? <h2 className="page-heading">{menu.name}</h2> : <h1 className="page-heading">{menu.name}</h1>}
        {menu.categories.filter((category) => category.dishes.length > 0).map((category) => (
          <section className="surface stack" key={category.id}>
            {preview ? <h3>{category.name}</h3> : <h2>{category.name}</h2>}
            <ul className="list" role="list">
              {category.dishes.map((dish) => (
                <li key={dish.id}>
                  <article className="dish">
                    <div>
                      {preview ? <h4>{dish.name}</h4> : <h3>{dish.name}</h3>}
                      {dish.description ? <p>{dish.description}</p> : null}
                    </div>
                    <p className="dish-price" lang={locale}>{formatEuroPrice(dish.price_cents, locale)}</p>
                  </article>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
