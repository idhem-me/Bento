import { Collapsible } from "@base-ui/react/collapsible";
import type { ReactNode } from "react";
import { PracticalInformation } from "@/components/practical-info";
import { MenuPhoto, type MenuPhotoScope } from "@/components/menu-photo";
import { dietaryTags, dietaryText, hasDietaryTag } from "@/lib/dietary";
import type { MenuContent as Menu } from "@/lib/menu";
import { menuText } from "@/lib/menu-translation";
import { formatEuroPrice } from "@/lib/menu-values";
import { formulaText, text, type Locale } from "@/lib/locale";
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
export const formulasAnchor = "formulas";

export function categoryAnchor(id: string) {
  return `category-${id}`;
}

function TranslationNote({ fragment, inset = false }: { fragment: ReturnType<typeof menuText>; inset?: boolean }) {
  const className = inset ? `${styles.translationNote} ${styles.dishTranslation}` : styles.translationNote;
  if (fragment.fallback) return <p className={className}>{text.en.frenchOnly}</p>;
  if (!fragment.needsReview) return null;

  return <details className={className}>
    <summary>Translation may be outdated. View French source</summary>
    <p className={styles.composition} lang="fr">{fragment.source}</p>
  </details>;
}

function DishEntry({ dish, locale, preview, translations, photoScope }: {
  dish: Dish; locale: Locale; preview: boolean; translations?: Menu["translations"]; photoScope: MenuPhotoScope;
}) {
  const Heading = preview ? "h4" : "h3";
  const name = menuText(locale, translations, "dish", dish.id, "name", dish.name);
  const description = menuText(locale, translations, "dish", dish.id, "description", dish.description);
  const tags = dietaryTags.filter((tag) => hasDietaryTag(dish, tag));
  const dietaryLabels = tags.length > 0 ? <ul className={`row ${styles.tags}`} lang={locale} role="list">
    {tags.map((tag) => <li className={styles.tag} key={tag}>{dietaryText[locale][tag]}</li>)}
  </ul> : null;
  const title = (
    <>
      <span className={styles.name} lang={name.language}>{name.value}</span>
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
          <TranslationNote fragment={name} inset />
          {dietaryLabels}
          <Collapsible.Panel className={styles.detail}>
            <div className="field">
              {description.value ? <>
                <p lang={description.language}>{description.value}</p>
                <TranslationNote fragment={description} />
              </> : <p>{copy[locale].noDescription}</p>}
              {dish.photo ? <MenuPhoto key={dish.photo.id} photo={dish.photo} scope={photoScope} locale={locale} /> : null}
            </div>
          </Collapsible.Panel>
        </Collapsible.Root>
      ) : (
        <>
          <Heading>
            <button className={styles.trigger} type="button" disabled>
              {title}
              <span className={styles.soldOut} lang={locale}>{copy[locale].soldOut}</span>
            </button>
          </Heading>
          <TranslationNote fragment={name} inset />
          {dietaryLabels}
        </>
      )}
    </article>
  );
}

export function MenuContent({ menu, locale, photoScope, preview = false, beforeCategories, emptyMessage }: {
  menu: Menu; locale: Locale; photoScope: MenuPhotoScope; preview?: boolean; beforeCategories?: ReactNode; emptyMessage?: string;
}) {
  const categories = menu.categories.filter((category) => category.dishes.length > 0);
  const RestaurantHeading = preview ? "h2" : "h1";
  const CategoryHeading = preview ? "h3" : "h2";
  const FormulaHeading = preview ? "h4" : "h3";
  return (
    <div className="stack">
      <RestaurantHeading className="page-heading" lang="fr">{menu.name}</RestaurantHeading>
      {menu.photo ? <MenuPhoto key={menu.photo.id} photo={menu.photo} scope={photoScope} locale={locale} /> : null}
      {beforeCategories}
      {categories.length === 0 ? <p className="notice">{emptyMessage ?? copy[locale].empty}</p> : null}
      {categories.map((category) => {
        const anchor = categoryAnchor(category.id);
        const name = menuText(locale, menu.translations, "category", category.id, "name", category.name);
        return (
          <section className="surface stack" key={category.id} id={anchor} aria-labelledby={`${anchor}-title`}
            tabIndex={preview ? undefined : -1}>
            <div>
              <CategoryHeading id={`${anchor}-title`} lang={name.language}>{name.value}</CategoryHeading>
              <TranslationNote fragment={name} />
            </div>
            <ul className="list" role="list">
              {category.dishes.map((dish) => (
                <li key={dish.id}>
                  <DishEntry dish={dish} locale={locale} preview={preview} translations={menu.translations} photoScope={photoScope} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
      {menu.set_menus.length > 0 ? (
        <section className="surface stack" id={formulasAnchor} aria-labelledby="formulas-title" tabIndex={preview ? undefined : -1}>
          <CategoryHeading id="formulas-title">{formulaText[locale].title}</CategoryHeading>
          <ul className="list" role="list">
            {menu.set_menus.map((formula) => {
              const name = menuText(locale, menu.translations, "set_menu", formula.id, "name", formula.name);
              const composition = menuText(locale, menu.translations, "set_menu", formula.id, "description", formula.description);
              return (
                <li className="field" key={formula.id}>
                  <div className="row">
                    <FormulaHeading lang={name.language}>{name.value}</FormulaHeading>
                    <p className="dish-price">{formatEuroPrice(formula.price_cents, locale)}</p>
                  </div>
                  <TranslationNote fragment={name} />
                  <p className={styles.composition} lang={composition.language}>{composition.value}</p>
                  <TranslationNote fragment={composition} />
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}
      <PracticalInformation info={menu.practical_info} locale={locale} preview={preview} />
    </div>
  );
}
