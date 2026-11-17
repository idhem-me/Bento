import { Collapsible } from "@base-ui/react/collapsible";
import type { MenuContent as Menu } from "@/lib/menu";
import { formatEuroPrice } from "@/lib/menu-values";
import { text, type Locale } from "@/lib/locale";
import styles from "./menu-content.module.css";

const copy = {
  fr: {
    soldOut: "Épuisé",
    empty: "Aucun plat à afficher pour le moment.",
    noDescription: "Aucune description pour ce plat.",
  },
  en: {
    soldOut: "Sold out",
    empty: "There are no dishes to show right now.",
    noDescription: "There is no description for this dish.",
  },
} as const;

type Dish = Menu["categories"][number]["dishes"][number];

function DishEntry({ dish, locale, preview }: { dish: Dish; locale: Locale; preview: boolean }) {
  const Heading = preview ? "h4" : "h3";
  const title = (
    <>
      <span className={styles.name}>{dish.name}</span>
      <span className="dish-price" lang={locale}>{formatEuroPrice(dish.price_cents, locale)}</span>
    </>
  );

  return (
    <article className={styles.dish}>
      {dish.is_available ? (
        <Collapsible.Root>
          <Heading>
            <Collapsible.Trigger className={styles.trigger}>{title}</Collapsible.Trigger>
          </Heading>
          <Collapsible.Panel className={styles.detail}>
            {dish.description ? <p>{dish.description}</p> : <p lang={locale}>{copy[locale].noDescription}</p>}
          </Collapsible.Panel>
        </Collapsible.Root>
      ) : (
        <Heading>
          <button className={styles.trigger} type="button" disabled>
            {title}
            <span className={styles.soldOut} lang={locale}>{copy[locale].soldOut}</span>
          </button>
        </Heading>
      )}
    </article>
  );
}

export function MenuContent({ menu, locale, preview = false }: { menu: Menu; locale: Locale; preview?: boolean }) {
  const categories = menu.categories.filter((category) => category.dishes.length > 0);
  return (
    <div className="stack">
      {locale === "en" && categories.length > 0 ? <p className="notice">{text.en.frenchOnly}</p> : null}
      <div className="stack" lang="fr">
        {preview ? <h2 className="page-heading">{menu.name}</h2> : <h1 className="page-heading">{menu.name}</h1>}
        {categories.length === 0 ? <p className="notice" lang={locale}>{copy[locale].empty}</p> : null}
        {categories.map((category) => (
          <section className="surface stack" key={category.id}>
            {preview ? <h3>{category.name}</h3> : <h2>{category.name}</h2>}
            <ul className="list" role="list">
              {category.dishes.map((dish) => (
                <li key={dish.id}>
                  <DishEntry dish={dish} locale={locale} preview={preview} />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
