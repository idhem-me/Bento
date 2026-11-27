"use client";

import { Button } from "@base-ui/react/button";
import { Input } from "@base-ui/react/input";
import { useActionState, useEffect, useId, useRef, useState } from "react";
import { DietaryCheckbox } from "@/components/dietary-checkbox";
import { dietaryText } from "@/lib/dietary";
import type { FormState } from "@/lib/draft-form";
import { catalogueText, formulaText, text, type Locale } from "@/lib/locale";
import { editEuroPrice } from "@/lib/menu-values";

type EditorControl = { kind: "category"; name: string } |
  { kind: "dish"; name: string; description: string; vegetarian: boolean; vegan: boolean } |
  { kind: "formula"; name: string; description: string; price: number | null };

function CatalogueFields({ id, locale, control, creating, pending, state }: {
  id: string; locale: Locale; control: EditorControl; creating: boolean; pending: boolean; state: FormState;
}) {
  const [name, setName] = useState(control.name);
  const [description, setDescription] = useState(control.kind === "category" ? "" : control.description);
  const [price, setPrice] = useState(control.kind === "formula" && control.price !== null ? editEuroPrice(control.price, locale) : "");
  const [vegetarian, setVegetarian] = useState(control.kind === "dish" && control.vegetarian);
  const [vegan, setVegan] = useState(control.kind === "dish" && control.vegan);
  const common = text[locale];
  const copy = catalogueText[locale];
  const food = dietaryText[locale];
  const formula = formulaText[locale];
  const nameLabel = { category: copy.categoryName, dish: common.dish, formula: formula.name }[control.kind];
  const errorId = `${id}-error`;
  return (
    <>
      <div className="field">
        <label htmlFor={`${id}-${control.kind}`}>{nameLabel}</label>
        <Input id={`${id}-${control.kind}`} name={control.kind} className="input" required readOnly={pending}
          value={name} onChange={(event) => setName(event.currentTarget.value)}
          aria-invalid={state.field === control.kind || undefined}
          aria-describedby={state.field === control.kind ? errorId : undefined} />
      </div>
      {control.kind !== "category" ? <>
        <div className="field">
          <label htmlFor={`${id}-description`}>{control.kind === "formula" ? formula.composition : common.description}</label>
          <textarea id={`${id}-description`} name="description" className="input" readOnly={pending} required={control.kind === "formula"}
            value={description} onChange={(event) => setDescription(event.currentTarget.value)}
            aria-invalid={state.field === "description" || undefined}
            aria-describedby={state.field === "description" ? errorId : undefined} />
        </div>
        {creating || control.kind === "formula" ? <div className="field">
          <label htmlFor={`${id}-price`}>{common.price}</label>
          <Input id={`${id}-price`} name="price" className="input" inputMode="decimal" required readOnly={pending}
            value={price} onChange={(event) => setPrice(event.currentTarget.value)}
            aria-invalid={state.field === "price" || undefined}
            aria-describedby={`${id}-hint${state.field === "price" ? ` ${errorId}` : ""}`} />
          <p id={`${id}-hint`}>{common.priceHint}</p>
        </div> : null}
        {control.kind === "dish" ? <fieldset className="option-fieldset">
          <legend>{copy.dietary}</legend>
          <div className="field">
            <DietaryCheckbox id={`${id}-vegetarian`} name="vegetarian" label={food.vegetarian}
              checked={vegetarian} onCheckedChange={setVegetarian} disabled={pending} />
            <DietaryCheckbox id={`${id}-vegan`} name="vegan" label={food.vegan}
              checked={vegan} onCheckedChange={setVegan} disabled={pending} />
          </div>
        </fieldset> : null}
      </> : null}
    </>
  );
}

export function CatalogueForm({ action, locale, control, creating, reload }: {
  action: (state: FormState, form: FormData) => Promise<FormState>;
  locale: Locale; control: EditorControl; creating: boolean; reload: string;
}) {
  const [state, submit, pending] = useActionState(action, {});
  const id = useId();
  const alert = useRef<HTMLDivElement>(null);
  const copy = catalogueText[locale];
  const common = text[locale];
  const needsReload = state.problem === "stale" || state.problem === "unknownSave";
  const blocked = needsReload || (creating && state.updated === true);
  const saved = state.updated && !pending;
  const label = {
    category: creating ? copy.addCategory : copy.saveCategory, dish: copy.saveDish, formula: formulaText[locale].save,
  }[control.kind];

  useEffect(() => {
    if (state.problem && !pending) {
      (state.field ? document.getElementById(`${id}-${state.field}`) : alert.current)?.focus();
    }
  }, [id, pending, state]);

  return (
    <form action={submit} className="stack" onSubmit={(event) => {
      if (pending || blocked) event.preventDefault();
    }}>
      <CatalogueFields id={id} key={JSON.stringify(control)} locale={locale} control={control}
        creating={creating} pending={pending || (creating && state.updated === true)} state={state} />
      {state.problem && !pending ? <div className="feedback error" id={`${id}-error`} role="alert" tabIndex={-1} ref={alert}>
        {common[state.problem]}
        {needsReload ? <p><a className="link" href={reload}>{common.reload}</a></p> : null}
      </div> : null}
      <div><Button type="submit" className="button" aria-disabled={pending || blocked || undefined}>
        {pending ? common.saving : label}
      </Button></div>
      <p className={saved ? "feedback" : "status-message"} role="status">{saved ? common.saved : null}</p>
    </form>
  );
}

export function ArchiveForm({ action, locale, kind, reload }: {
  action: (state: FormState, form: FormData) => Promise<FormState>;
  locale: Locale; kind: EditorControl["kind"]; reload: string;
}) {
  const [state, submit, pending] = useActionState(action, {});
  const alert = useRef<HTMLDivElement>(null);
  const copy = catalogueText[locale];
  const common = text[locale];
  const needsReload = state.problem === "stale" || state.problem === "unknownSave";
  const formula = formulaText[locale];
  const label = { category: copy.archiveCategory, dish: copy.archiveDish, formula: formula.archive }[kind];
  const hint = { category: copy.archiveCategoryHint, dish: copy.archiveDishHint, formula: formula.archiveHint }[kind];

  useEffect(() => {
    if (state.problem && !pending) alert.current?.focus();
  }, [pending, state]);

  return (
    <form action={submit} className="surface field" onSubmit={(event) => {
      if (pending || needsReload) event.preventDefault();
    }}>
      <p>{hint}</p>
      {state.problem && !pending ? <div className="feedback error" role="alert" tabIndex={-1} ref={alert}>
        {common[state.problem]}
        {needsReload ? <p><a className="link" href={reload}>{common.reload}</a></p> : null}
      </div> : null}
      <div><Button type="submit" className="button-secondary" aria-disabled={pending || needsReload || undefined}>
        {pending ? common.saving : label}
      </Button></div>
    </form>
  );
}

export function ArchiveNotice({ locale }: { locale: Locale }) {
  const status = useRef<HTMLParagraphElement>(null);
  useEffect(() => status.current?.focus(), []);
  return <p className="feedback" role="status" ref={status} tabIndex={-1}>{catalogueText[locale].archived}</p>;
}
