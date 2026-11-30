"use client";

import { Button } from "@base-ui/react/button";
import { Input } from "@base-ui/react/input";
import { useActionState, useEffect, useRef, useState } from "react";
import type { FieldName, FormState } from "@/lib/draft-form";
import { text, type Locale } from "@/lib/locale";

type Action = (state: FormState, form: FormData) => Promise<FormState>;

function Feedback({ state, locale, reload }: { state: FormState; locale: Locale; reload?: string }) {
  const message = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (state.problem) {
      const field = state.field ? document.getElementById(state.field) : null;
      (field ?? message.current)?.focus();
    }
  }, [state]);

  if (!state.problem) return null;
  const needsReload = ["stale", "stalePublish", "unknownSave", "unknownPublish"].includes(state.problem);
  return (
    <div ref={message} tabIndex={-1} role="alert" id="form-error" className="feedback error">
      {text[locale][state.problem]}
      {reload && needsReload ? <p><a className="link" href={reload}>{text[locale].reload}</a></p> : null}
    </div>
  );
}

export function LoginForm({ action, locale }: { action: Action; locale: Locale }) {
  const [state, submit, pending] = useActionState(action, {});
  const [email, setEmail] = useState("");
  const copy = text[locale];
  return (
    <form action={submit} className="stack">
      <div className="field">
        <label htmlFor="email">{copy.email}</label>
        <Input className="input" id="email" name="email" type="email" autoComplete="email"
          required value={email} onChange={(event) => setEmail(event.currentTarget.value)} />
      </div>
      <div className="field">
        <label htmlFor="password">{copy.password}</label>
        <Input className="input" id="password" name="password" type="password" required autoComplete="current-password" />
      </div>
      <Feedback state={state} locale={locale} />
      <div><Button type="submit" className="button" disabled={pending}>{pending ? copy.pending : copy.login}</Button></div>
    </form>
  );
}

export function DraftForm({
  action, locale, initial, reload,
}: {
  action: Action; locale: Locale; initial: Partial<Record<FieldName, string>>; reload: string;
}) {
  const [state, submit, pending] = useActionState(action, {});
  const [values, setValues] = useState(initial);
  const copy = text[locale];
  const fields = initial.category === undefined ? ["restaurantName"] as const :
    ["restaurantName", "category", "dish", "description", "price"] as const;
  const full = fields.length > 1;
  const refreshNeeded = state.problem === "stale" || state.problem === "unknownSave";
  return (
    <form action={submit} className="stack">
      {fields.map((field) => {
        const invalid = state.field === field;
        const controls = {
          id: field, name: field, className: "input", value: values[field] ?? "",
          "aria-invalid": invalid || undefined,
          "aria-describedby": [field === "price" ? "price-hint" : "", invalid ? "form-error" : ""].filter(Boolean).join(" ") || undefined,
        };
        return (
          <div className="field" key={field}>
            <label htmlFor={field}>{copy[field]}</label>
            {field === "description" ? (
              <textarea {...controls} rows={4} onChange={(event) =>
                setValues({ ...values, [field]: event.currentTarget.value })} />
            ) : (
              <Input {...controls} required inputMode={field === "price" ? "decimal" : undefined}
                onChange={(event) => setValues({ ...values, [field]: event.currentTarget.value })} />
            )}
            {field === "price" ? <p id="price-hint">{copy.priceHint}</p> : null}
          </div>
        );
      })}
      <Feedback state={state} locale={locale} reload={reload} />
      <div><Button type="submit" className="button" disabled={pending || refreshNeeded}>
        {pending ? copy.saving : full ? copy.save : copy.continue}
      </Button></div>
    </form>
  );
}

export function CommandForm({
  action, locale, kind, reload,
}: { action: Action; locale: Locale; kind: "publish" | "logout"; reload?: string }) {
  const [state, submit, pending] = useActionState(action, {});
  const copy = text[locale];
  const blocked = state.problem === "stalePublish" || state.problem === "unknownPublish";
  return (
    <form action={submit} className="stack">
      <Feedback state={state} locale={locale} reload={reload} />
      <div><Button type="submit" className={kind === "publish" ? "button button-accent" : "button-secondary"}
        disabled={pending || blocked}>
        {kind === "publish" ? (pending ? copy.publishing : copy.publish) : (pending ? copy.pending : copy.logout)}
      </Button></div>
    </form>
  );
}
