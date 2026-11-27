"use client";

import { Button } from "@base-ui/react/button";
import { useSearchParams } from "next/navigation";
import { useId, useSyncExternalStore } from "react";
import { DietaryCheckbox } from "@/components/dietary-checkbox";
import { categoryAnchor, formulasAnchor, MenuContent } from "@/components/menu-content";
import { practicalInfoAnchor, practicalInfoTitle } from "@/components/practical-info";
import { Shell } from "@/components/shell";
import { dietaryTags, dietaryText, hasDietaryTag, type DietaryTag } from "@/lib/dietary";
import { formulaText, type Locale } from "@/lib/locale";
import type { MenuContent as Menu } from "@/lib/menu";
import { menuText } from "@/lib/menu-translation";
import { hasPracticalInfo } from "@/lib/practical-info";
import styles from "./menu-content.module.css";

const copy = {
  fr: {
    categories: "Catégories de la carte", sections: "Sommaire de la carte", filters: "Filtres alimentaires",
    clear: "Effacer les filtres", noMatches: "Aucun plat ne correspond.",
    count: (value: number) => value === 1 ? "1 plat affiché" : `${value} plats affichés`,
  },
  en: {
    categories: "Menu categories", sections: "Menu contents", filters: "Dietary filters",
    clear: "Clear filters", noMatches: "No dishes match.",
    count: (value: number) => value === 1 ? "1 dish shown" : `${value} dishes shown`,
  },
} as const;

function listenToHash(listener: () => void) {
  window.addEventListener("hashchange", listener);
  window.addEventListener("popstate", listener);
  return () => {
    window.removeEventListener("hashchange", listener);
    window.removeEventListener("popstate", listener);
  };
}

function filterMenu(categories: Menu["categories"], tags: readonly DietaryTag[]) {
  return categories.map((category) => ({
    ...category,
    dishes: category.dishes.filter((dish) => tags.every((tag) => hasDietaryTag(dish, tag))),
  })).filter((category) => category.dishes.length > 0);
}

function existingSectionHash(hash: string, categories: Menu["categories"], fixedSections: string[]) {
  return [...fixedSections, ...categories.map(({ id }) => categoryAnchor(id))].some((section) => `#${section}` === hash)
    ? hash : "";
}

export function PublicMenu({ menu, locale, path, slug }: { menu: Menu; locale: Locale; path: string; slug: string }) {
  const search = useSearchParams();
  const hash = useSyncExternalStore(listenToHash, () => window.location.hash, () => "");
  const groupId = useId();
  const labels = copy[locale];
  const formula = formulaText[locale];
  const hasFormulas = menu.set_menus.length > 0;
  const hasInfo = hasPracticalInfo(menu.practical_info);
  const fixedSections = [...(hasFormulas ? [formulasAnchor] : []), ...(hasInfo ? [practicalInfoAnchor] : [])];
  const available = dietaryTags.filter((tag) => menu.categories.some((category) =>
    category.dishes.some((dish) => hasDietaryTag(dish, tag)),
  ));
  const selected = available.filter((tag) => search.getAll("diet").includes(tag));
  const categories = filterMenu(menu.categories, selected);
  const count = categories.reduce((total, category) => total + category.dishes.length, 0);
  const hasDishes = menu.categories.some((category) => category.dishes.length > 0);
  const query = new URLSearchParams(selected.map((tag) => ["diet", tag])).toString();

  function changeFilter(tag?: DietaryTag, checked = false) {
    const current = new URLSearchParams(window.location.search);
    const next = tag === undefined ? [] : available.filter((value) =>
      value === tag ? checked : current.getAll("diet").includes(value),
    );
    current.delete("diet");
    next.forEach((value) => current.append("diet", value));
    const updatedQuery = current.toString();
    const updatedHash = existingSectionHash(window.location.hash, filterMenu(menu.categories, next), fixedSections);
    window.history.replaceState(null, "", `${window.location.pathname}${updatedQuery ? `?${updatedQuery}` : ""}${updatedHash}`);
  }

  const navigation = <>
    {available.length > 0 ? <fieldset className={`surface ${styles.filters}`}>
      <legend className={styles.legend}>{labels.filters}</legend>
      <div className="row">
        {available.map((tag) => <DietaryCheckbox key={tag} id={`${groupId}-${tag}`} label={dietaryText[locale][tag]}
          checked={selected.includes(tag)} onCheckedChange={(checked) => changeFilter(tag, checked)} />)}
        <Button className="button-secondary" type="button" onClick={() => changeFilter()}>{labels.clear}</Button>
      </div>
      {hasFormulas ? <p>{formula.filterScope}</p> : null}
      <p role="status" aria-atomic="true">{labels.count(count)}</p>
    </fieldset> : hasDishes ? <p role="status">{labels.count(count)}</p> : null}
    {categories.length > 0 || fixedSections.length > 0 ? <nav aria-label={fixedSections.length > 0 ? labels.sections : labels.categories}>
      <ul className={`row ${styles.categoryList}`} role="list">
        {categories.map((category) => {
          const name = menuText(locale, menu.translations, "category", category.id, "name", category.name);
          return <li key={category.id}>
            <a className="link" lang={name.language} href={`#${categoryAnchor(category.id)}`}>{name.value}</a>
          </li>;
        })}
        {hasFormulas ? <li><a className="link" href={`#${formulasAnchor}`}>{formula.title}</a></li> : null}
        {hasInfo ? <li><a className="link" href={`#${practicalInfoAnchor}`}>{practicalInfoTitle[locale]}</a></li> : null}
      </ul>
    </nav> : null}
  </>;

  return (
    <Shell locale={locale} path={`${path}${query ? `?${query}` : ""}${existingSectionHash(hash, categories, fixedSections)}`}>
      <MenuContent menu={{ ...menu, categories }} locale={locale} photoScope={{ slug }} beforeCategories={navigation}
        emptyMessage={selected.length > 0 ? labels.noMatches : undefined} />
    </Shell>
  );
}
