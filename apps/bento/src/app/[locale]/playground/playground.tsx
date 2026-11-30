"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { Button } from "@base-ui/react/button";
import { Tabs } from "@base-ui/react/tabs";
import { ContentSegmentIndicator, SegmentIndicator } from "@/components/segment-indicator";
import { Collapsible } from "@base-ui/react/collapsible";
import { Input } from "@base-ui/react/input";
import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { DietaryCheckbox } from "@/components/dietary-checkbox";
import { DetailCard } from "@/components/detail-card";
import { BottomNavigation, MobileSamples } from "@/components/ds-mobile";
import { PickerSamples } from "@/components/ds-pickers";
import type { Locale } from "@/lib/locale";
import styles from "./playground.module.css";
import { useDensity } from "./use-density";

const families = [
  { id: "components", fr: "Actions", en: "Actions", icon: "grid" },
  { id: "fields", fr: "Champs", en: "Fields", icon: "controls" },
  { id: "feedback", fr: "États", en: "Feedback", icon: "layers" },
  { id: "navigation", fr: "Navigation", en: "Navigation", icon: "type" },
] as const;

function Sample({ title, children }: { title: string; children: ReactNode }) {
  return <article className={styles.sample}><h3>{title}</h3><div className={styles.preview}>{children}</div></article>;
}

function Family({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return <section className={styles.family} id={id} aria-labelledby={`${id}-title`}>
    <h2 id={`${id}-title`}>{title}</h2><div className={styles.cards}>{children}</div>
  </section>;
}

type Theme = "system" | "light" | "dark";

function cataloguePath(locale: Locale, mobile: boolean, theme: Theme) {
  const query = new URLSearchParams();
  if (mobile) query.set("view", "mobile");
  if (theme !== "system") query.set("theme", theme);
  return `/${locale}/playground${query.size ? "?" + query : ""}`;
}

export function Playground({ locale, mobile, theme }: { locale: Locale; mobile: boolean; theme: Theme }) {
  const fr = locale === "fr";
  const { profile, size, setSize } = useDensity(mobile);
  const densityLabel = profile === "mobile"
    ? (fr ? "Densité mobile" : "Mobile density")
    : (fr ? "Densité bureau" : "Desktop density");
  const [tab, setTab] = useState("preview");
  const [activeHref, setActiveHref] = useState("#components");
  const [response, setResponse] = useState("");
  const [note, setNote] = useState("");
  const items = families.map(family => ({ href: "#" + family.id, label: family[locale], icon: family.icon }));
  const themes = ["system", "light", "dark"] as const;
  const saved = fr ? "Enregistré." : "Saved.";
  const error = fr ? "Saisissez un libellé." : "Enter a label.";
  const invalid = note.trim().length === 0;

  useEffect(() => {
    function updateSection() {
      const bottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1;
      const current = families.filter(({ id }) => {
        const rect = document.getElementById(id)?.getBoundingClientRect();
        return rect && rect.top <= window.innerHeight / 3;
      }).at(-1);
      setActiveHref("#" + (bottom ? "navigation" : current?.id ?? "components"));
    }
    updateSection();
    window.addEventListener("scroll", updateSection, { passive: true });
    window.addEventListener("resize", updateSection);
    return () => {
      window.removeEventListener("scroll", updateSection);
      window.removeEventListener("resize", updateSection);
    };
  }, []);

  return <div className={styles.catalogue} data-playground-theme={theme} data-mobile={mobile || undefined} data-size={size}>
    <a className="skip-link" href="#content">{fr ? "Aller au contenu" : "Skip to content"}</a>
    <header className={styles.topbar}>
      <div className={styles.brand}><span className={styles.brandMark} aria-hidden="true"><i/><i/><i/></span>Bento</div>
      <nav className={styles.languages} aria-label={fr ? "Langue" : "Language"}>
        {(["fr", "en"] as const).map(lang => <Link key={lang} lang={lang} hrefLang={lang}
          aria-label={lang === "fr" ? "Français" : "English"} href={cataloguePath(lang, mobile, theme)}
          aria-current={locale === lang ? "page" : undefined}>{lang.toUpperCase()}</Link>)}
      </nav>
    </header>
    <main id="content" tabIndex={-1} className={styles.main}>
      <div className={styles.heading}>
        <h1>{fr ? "Composants" : "Components"}</h1>
        <Link className={styles.viewLink} href={cataloguePath(locale, !mobile, theme)}>
          {mobile ? (fr ? "Pleine largeur" : "Full width") : (fr ? "Aperçu mobile" : "Mobile preview")}
        </Link>
      </div>
      <div className={styles.appearance}>
        <span id="appearance-label">{fr ? "Apparence" : "Appearance"}</span>
        <nav className={`segment-bar ${styles.themeOptions}`} aria-labelledby="appearance-label">
          <SegmentIndicator count={themes.length} index={themes.indexOf(theme)} />
          {themes.map((value, index) => <Link key={value} replace scroll={false}
            href={cataloguePath(locale, mobile, value)} aria-current={theme === value ? "true" : undefined}>
            {(fr ? ["Système", "Clair", "Sombre"] : ["System", "Light", "Dark"])[index]}
          </Link>)}
        </nav>
      </div>
      <div className={styles.toolbar}>
        <nav className={`segment-bar ${styles.directory}`} aria-label={fr ? "Familles de composants" : "Component families"}>
          <ContentSegmentIndicator activeHref={activeHref} />
          {items.map(item => <a key={item.href} href={item.href} aria-current={activeHref === item.href ? "location" : undefined}>{item.label}</a>)}
        </nav>
        <div className={styles.density}><span id="density-label">{densityLabel}</span>
        <div className={`segment-bar ${styles.sizeControl}`} role="group" aria-labelledby="density-label">
          <SegmentIndicator count={3} index={["sm","md","lg"].indexOf(size)} />
          {(["sm", "md", "lg"] as const).map((value, index) => <button key={value} type="button" onClick={() => setSize(value)}
            aria-pressed={size === value} aria-label={(fr ? ["Compact", "Standard", "Confort"] : ["Compact", "Standard", "Comfortable"])[index]}>
            {["S", "M", "L"][index]}</button>)}
        </div></div>
      </div>
      <Family id="components" title="Actions">
        <DetailCard title={fr ? "Le déjeuner" : "Lunch menu"} category={fr ? "Formule" : "Set menu"}
          value={fr ? "19,00 €" : "€19.00"}>
          {fr ? "Plat du jour et dessert de saison." : "Dish of the day and seasonal dessert."}
        </DetailCard>
        <Sample title={fr ? "Boutons" : "Buttons"}>
          <Button className="button" onClick={() => setResponse(saved)}>{fr ? "Enregistrer" : "Save"}</Button>
          <Button className="button button-accent" onClick={() => setResponse(fr ? "Publication simulée." : "Publication simulated.")}>
            {fr ? "Publier la carte" : "Publish menu"}
          </Button>
          <Button className="button-secondary" onClick={() => setResponse(fr ? "Réinitialisé." : "Reset.")}>{fr ? "Réinitialiser" : "Reset"}</Button>
          <a className="button-link" href="#fields">{fr ? "Voir les champs" : "View fields"}</a>
          <Button className="button-ghost" onClick={() => setResponse(fr ? "Annulé." : "Cancelled.")}>{fr ? "Annuler" : "Cancel"}</Button>
          <Button className="button" disabled>{fr ? "Indisponible" : "Unavailable"}</Button>
          <p className="status-message" role="status">{response}</p>
        </Sample>
        <Sample title={fr ? "Lien et panneau dépliable" : "Link and disclosure"}>
          <a className="link" href="#navigation">{fr ? "Voir la navigation" : "View navigation"}</a>
          <Collapsible.Root className={styles.disclosure}>
            <Collapsible.Trigger className={styles.disclosureTrigger}>{fr ? "Afficher les détails" : "Show details"}<span aria-hidden="true">⌄</span></Collapsible.Trigger>
            <Collapsible.Panel className={styles.disclosureBody}>{fr ? "Contenu du panneau." : "Panel content."}</Collapsible.Panel>
          </Collapsible.Root>
        </Sample>
      </Family>
      <Family id="fields" title={fr ? "Champs et choix" : "Fields and choices"}>
        <Sample title={fr ? "Saisie" : "Text inputs"}>
          <label className="field">{fr ? "Texte" : "Text"}<Input className="input" placeholder={fr ? "Votre texte" : "Your text"}/></label>
          <label className="field">{fr ? "Texte long" : "Multiline text"}<textarea className="input" /></label>
          <label className="field">{fr ? "Lecture seule" : "Read only"}<Input className="input" readOnly value="Bento" /></label>
          <label className="field">{fr ? "Fichier" : "File"}<input type="file" className="input" /></label>
          <label className="field">{fr ? "Heure" : "Time"}<Input type="time" className="input" defaultValue="12:30" /></label>
        </Sample>
        <Sample title={fr ? "Sélecteurs" : "Pickers"}><PickerSamples locale={locale}/></Sample>
        <Sample title={fr ? "Cases à cocher" : "Checkboxes"}>
          <DietaryCheckbox id="catalogue-enabled" label={fr ? "Activer les notifications" : "Enable notifications"} defaultChecked />
          <DietaryCheckbox id="catalogue-disabled" label={fr ? "Option indisponible" : "Unavailable option"} disabled />
        </Sample>
        <Sample title={fr ? "Boutons radio" : "Radio buttons"}>
          <fieldset className="option-fieldset"><legend>{fr ? "Visibilité" : "Visibility"}</legend>
            <RadioGroup className="field" defaultValue="public" aria-label={fr ? "Visibilité" : "Visibility"}>
              {["public", "private"].map((value, i) => <label key={value} className="service-choice">
                <Radio.Root className="service-radio" value={value}><Radio.Indicator className="service-radio-indicator"/></Radio.Root>
                {i === 0 ? "Public" : fr ? "Privé" : "Private"}
              </label>)}
            </RadioGroup>
          </fieldset>
        </Sample>
      </Family>
      <Family id="feedback" title={fr ? "États et messages" : "States and feedback"}>
        <Sample title={fr ? "Validation" : "Validation"}>
          <label className="field">{fr ? "Libellé requis" : "Required label"}
            <Input className="input" required value={note} aria-invalid={invalid} aria-describedby="field-message"
              onChange={event => setNote(event.target.value)} /></label>
          <p id="field-message" className={invalid ? "feedback error" : "feedback"} aria-live="polite">
            {invalid ? error : fr ? "Libellé valide." : "Valid label."}</p>
        </Sample>
        <Sample title={fr ? "Indicateurs" : "Indicators"}>
          <div className={styles.tagRow}><span className={styles.tag}>{fr ? "Brouillon" : "Draft"}</span><span className={styles.tag}>{fr ? "Publié" : "Published"}</span></div>
          <div className="notice">{fr ? "Une mise à jour est disponible." : "An update is available."}</div>
        </Sample>
      </Family>
      <Family id="navigation" title={fr ? "Navigation et panneaux" : "Navigation and panels"}>
        <Sample title={fr ? "Onglets" : "Tabs"}>
          <Tabs.Root value={tab} onValueChange={value => setTab(String(value))}>
            <Tabs.List className={`segment-bar ${styles.sizeControl}`} activateOnFocus aria-label={fr ? "Exemple d’onglets" : "Example tabs"}>
              <SegmentIndicator count={2} index={tab === "preview" ? 0 : 1} />
              <Tabs.Tab value="preview">{fr ? "Aperçu" : "Preview"}</Tabs.Tab>
              <Tabs.Tab value="details">{fr ? "Détails" : "Details"}</Tabs.Tab>
            </Tabs.List>
            <Tabs.Panel className={styles.tabPanel} value="preview">{fr ? "Exemple de contenu du composant." : "Component content preview."}</Tabs.Panel>
            <Tabs.Panel className={styles.tabPanel} value="details">{fr ? "Utilisez les flèches du clavier pour changer d’onglet." : "Use the arrow keys to switch tabs."}</Tabs.Panel>
          </Tabs.Root>
        </Sample>
        <div className={styles.mobileSamples}><MobileSamples locale={locale} /></div>
      </Family>
    </main>
    <div className={styles.bottom}><BottomNavigation label={fr ? "Familles de composants" : "Component families"} items={items} activeHref={activeHref} /></div>
  </div>;
}
