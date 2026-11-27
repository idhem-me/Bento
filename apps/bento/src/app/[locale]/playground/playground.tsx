"use client";

import { useState, type ReactNode } from "react";
import { Shell } from "@/components/shell";
import { LoginForm, CommandForm, DraftForm } from "@/components/forms";
import { AccountRequestForm } from "@/components/account-request-form";
import { CatalogueForm, ArchiveForm, ArchiveNotice } from "@/components/catalogue-form";
import { ServiceForm } from "@/components/service-form";
import { InformationForm } from "@/components/information-form";
import { PhotoForm } from "@/components/photo-form";
import { TranslationForm } from "@/components/translation-form";
import { MenuContent } from "@/components/menu-content";
import { SharePublicMenu } from "@/components/share-public-menu";
import { DietaryCheckbox } from "@/components/dietary-checkbox";
import { emptyPracticalInfo } from "@/lib/practical-info";
import type { Locale } from "@/lib/locale";
import type { MenuContent as Menu } from "@/lib/menu";

const dish = { id: "courge", name: "Courge rôtie", description: "Crème de haricots blancs et sauge.",
  price_cents: 1450, is_available: true, is_vegetarian: true, is_vegan: true };
const menu: Menu = {
  name: "Atelier Bento",
  categories: [{ id: "plats", name: "À la carte", dishes: [dish,
    { ...dish, id: "poire", name: "Poire pochée", price_cents: 650, is_available: false }] }],
  set_menus: [{ id: "midi", name: "Le déjeuner", description: "Plat et dessert", price_cents: 1900 }],
  practical_info: { ...emptyPracticalInfo, address: "12 rue des Jardins" },
};

function Sample({ title, children }: { title: string; children: ReactNode }) {
  return <details open className="surface sample"><summary>{title}</summary><div className="stack">{children}</div></details>;
}

function SizeSample({ size, title, fr }: { size: string; title: string; fr: boolean }) {
  const [saved, setSaved] = useState(false);
  return <form className="surface stack" data-size={size} onChange={() => setSaved(false)}
    onSubmit={event => { event.preventDefault(); setSaved(true); }}>
    <h3>{title}</h3>
    <label className="field">{fr ? "Plat" : "Dish"}<input className="input" defaultValue={fr ? "Courge rôtie" : "Roasted squash"} /></label>
    <label className="field">{fr ? "Catégorie" : "Category"}<span className="select-wrap"><select className="input">
      <option>{fr ? "Plats" : "Mains"}</option><option>Desserts</option>
    </select></span></label>
    <label className="field">Description<textarea className="input" /></label>
    <DietaryCheckbox id={`sample-${size}`} label={fr ? "Végétarien" : "Vegetarian"} />
    <div className="row"><button className="button">{fr ? "Enregistrer" : "Save"}</button>
      <button type="reset" className="button-secondary" onClick={() => setSaved(false)}>{fr ? "Rétablir" : "Reset"}</button></div>
    <span className="status-message" role="status">{saved && (fr ? "Enregistré" : "Saved")}</span>
  </form>;
}

export function Playground({ locale, mobile }: { locale: Locale; mobile: boolean }) {
  const fr = locale === "fr";
  const path = "/" + locale + "/playground";
  const [failure, setFailure] = useState(false);
  const [size, setSize] = useState("md");
  async function simulate() {
    await new Promise(resolve => setTimeout(resolve, 450));
    return failure ? { problem: "offline" as const } : { updated: true as const };
  }

  return <div className={mobile ? "mobile-catalogue" : undefined}><Shell locale={locale} path={mobile ? "/playground?view=mobile" : "/playground"}>
    <header className="stack"><h1 className="page-heading">{fr ? "Bibliothèque Bento" : "Bento library"}</h1>
      <p>{fr ? "Composants interactifs · données fictives · actions simulées localement." : "Interactive components · sample data · actions simulated locally."}</p>
      <a className="link" href={mobile ? path : path + "?view=mobile"}>{mobile
        ? (fr ? "Afficher en pleine largeur" : "Show full width")
        : (fr ? "Voir en largeur mobile" : "Show mobile width")}</a>
      <nav className="row"><a className="link" href="#components">{fr ? "Composants" : "Components"}</a>
        <a className="link" href="#menu">{fr ? "Carte" : "Menu"}</a>
        <a className="link" href="#editor">{fr ? "Gestion" : "Management"}</a>
        <a className="link" href="#account">{fr ? "Compte" : "Account"}</a></nav>
    </header>
    <section id="components" className="stack"><h2>{fr ? "Tailles des composants" : "Component sizes"}</h2>
      <div className="specimens">
        <SizeSample size="sm" title="Compact" fr={fr} />
        <SizeSample size="md" title="Standard" fr={fr} />
        <SizeSample size="lg" title={fr ? "Confort" : "Comfortable"} fr={fr} />
      </div>
    </section>
    <label className="field">{fr ? "Taille dans les parcours" : "Size in sample flows"}
      <span className="select-wrap"><select className="input" value={size} onChange={event => setSize(event.target.value)}>
        <option value="sm">Compact</option><option value="md">Standard</option>
        <option value="lg">{fr ? "Confort" : "Comfortable"}</option>
      </select></span>
    </label>
    <section id="menu" data-size={size} className="stack"><h2>{fr ? "Carte et partage" : "Menu and sharing"}</h2>
      <MenuContent locale={locale} menu={menu} photoScope={{ slug: "playground" }} preview />
      <SharePublicMenu locale={locale} path="#menu" url={path + (mobile ? "?view=mobile" : "") + "#menu"} />
    </section>
    <section id="editor" data-size={size} className="stack"><h2>{fr ? "Gestion du restaurant" : "Restaurant management"}</h2>
      <label><input type="checkbox" checked={failure} onChange={event => setFailure(event.target.checked)} /> {fr ? "Simuler un échec de sauvegarde du catalogue ou du service" : "Simulate a catalogue or service save failure"}</label>
      <Sample title={fr ? "Premier brouillon" : "First draft"}><DraftForm locale={locale} action={simulate} initial={{restaurantName: menu.name, category: "À la carte", dish: dish.name, price: "14,50"}} reload={path} /></Sample>
      <Sample title={fr ? "Plat et préférences alimentaires" : "Dish and dietary preferences"}><CatalogueForm locale={locale} control={{kind:"dish", name:dish.name, description:dish.description, vegetarian:true, vegan:true}} action={simulate} creating={false} reload={path} /></Sample>
      <Sample title={fr ? "Prix et disponibilité" : "Price and availability"}>
        <ServiceForm locale={locale} control={{kind:"price",current:1450}} action={simulate} reload={path} />
        <ServiceForm locale={locale} control={{kind:"availability",current:true}} action={simulate} reload={path} />
        <ServiceForm locale={locale} control={{kind:"visibility",current:true}} action={simulate} reload={path} />
      </Sample>
      <Sample title={fr ? "Informations pratiques" : "Practical information"}><InformationForm locale={locale} initial={emptyPracticalInfo} revision={1} timeZones={["Europe/Paris"]} href={path} signIn={path} action={async state => ({revision:state.revision+1,saved:true})} /></Sample>
      <Sample title="Photo"><PhotoForm locale={locale} restaurantId="demo" dishId={null} photo={null} href={path} signIn={path} action={async () => ({saved:"photo"})} /></Sample>
      <Sample title={fr ? "Traduction à revoir" : "Translation to review"}><TranslationForm locale={locale} automatic={false} reload={path} signIn={path} translation={{
        id:"translation",kind:"dish",item_id:dish.id,item_name:dish.name,field:"name",source:dish.name,english:"Roasted squash",status:"needs_review",is_draft:true,is_published:true,revision:1,processing:false,needs_review:true
      }} action={async state => ({saveCount:state.saveCount+1,success:"save"})} /></Sample>
      <Sample title={fr ? "Publication et archivage" : "Publication and archiving"}><CommandForm locale={locale} kind="publish" action={simulate} reload={path} /><ArchiveNotice locale={locale}/><ArchiveForm locale={locale} kind="dish" action={simulate} reload={path} /></Sample>
    </section>
    <section id="account" data-size={size} className="stack"><h2>{fr ? "Compte" : "Account"}</h2>
      <Sample title={fr ? "Connexion" : "Sign in"}><LoginForm locale={locale} action={async () => ({problem:"invalidCredentials"})} /></Sample>
      <Sample title={fr ? "Inscription" : "Registration"}><AccountRequestForm locale={locale} kind="register" action={async () => ({received:true})} /></Sample>
    </section>
  </Shell></div>;
}
