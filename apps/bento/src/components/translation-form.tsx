"use client";

import { Button } from "@base-ui/react/button";
import { Input } from "@base-ui/react/input";
import { useActionState, useEffect, useId, useRef, useState, type ChangeEvent } from "react";
import { text, type Locale } from "@/lib/locale";
import { translationLength, translationText, type MenuTranslation, type TranslationState } from "@/lib/translations";
import styles from "./translation-form.module.css";

export function TranslationForm({ action, locale, translation, automatic, reload, signIn }: {
  action: (state: TranslationState, form: FormData) => Promise<TranslationState>;
  locale: Locale;
  translation: MenuTranslation;
  automatic: boolean;
  reload: string;
  signIn: string;
}) {
  const [state, submit, pending] = useActionState(action, { saveCount: 0 });
  const [edit, setEdit] = useState<{ value: string; saveCount: number }>();
  const id = useId();
  const alert = useRef<HTMLDivElement>(null);
  const copy = translationText[locale];
  const common = text[locale];
  const english = edit?.saveCount === state.saveCount ? edit.value : translation.english ?? "";
  const dirty = english !== (translation.english ?? "");
  const invalid = state.problem === "invalid" && !pending;
  const needsReload = state.problem === "stale" || state.problem === "unknown";
  const blocked = needsReload || state.problem === "signIn" || state.problem === "denied";
  const errorId = `${id}-error`;
  const inputId = `${id}-english`;
  const feedback = state.success && !pending ? {
    save: copy.saved, confirm: copy.confirmed, regenerate: copy.requested,
  }[state.success] : undefined;
  const problem = state.problem && !pending ? {
    invalid: copy.invalid.replace("{limit}", new Intl.NumberFormat(locale).format(translationLength(translation.field))),
    stale: copy.stale,
    unknown: copy.unknown,
    denied: common.denied,
    signIn: copy.signIn,
    manualMode: copy.manualMode,
  }[state.problem] : undefined;
  const englishProps = {
    id: inputId, name: "english", className: "input", lang: "en", required: true, readOnly: pending,
    value: english, onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setEdit({ value: event.currentTarget.value, saveCount: state.saveCount });
    },
    "aria-invalid": invalid || undefined,
    "aria-describedby": invalid ? errorId : undefined,
  };

  useEffect(() => {
    if (!state.problem || pending) return;
    (state.problem === "invalid" ? document.getElementById(inputId) : alert.current)?.focus();
  }, [inputId, pending, state]);

  return (
    <form className="stack" action={submit} onSubmit={(event) => {
      if (pending || blocked) event.preventDefault();
    }}>
      <div className="grid">
        <div className="field">
          <p><strong>{copy.source}</strong></p>
          <p className={styles.source} lang="fr">{translation.source}</p>
        </div>
        <div className="field">
          <label htmlFor={inputId}>{copy.english}</label>
          {translation.field === "name" ? <Input {...englishProps} /> : <textarea {...englishProps} />}
        </div>
      </div>
      {problem ? (
        <div className="feedback error" id={errorId} role="alert" tabIndex={-1} ref={alert}>
          <p>{problem}</p>
          {blocked && dirty ? <p>{copy.keepInput}</p> : null}
          {needsReload ? <p><a className="link" href={reload}>{common.reload}</a></p> : null}
          {state.problem === "signIn" ? <p><a className="link" href={signIn}>{common.login}</a></p> : null}
        </div>
      ) : null}
      <div className="row">
        <Button type="submit" name="intent" value="save" className="button" aria-disabled={pending || blocked || undefined}>
          {pending ? common.saving : copy.save}
        </Button>
        {translation.needs_review && translation.english ? (
          <Button type="submit" name="intent" value="confirm" className="button-secondary" formNoValidate
            disabled={dirty} aria-disabled={pending || blocked || undefined}>
            {copy.confirm}
          </Button>
        ) : null}
        {automatic && !translation.processing && translation.status !== "pending" ? (
          <Button type="submit" name="intent" value="regenerate" className="button-secondary" formNoValidate
            disabled={dirty} aria-disabled={pending || blocked || undefined}>
            {translation.status === "failed" || translation.status === "quota" ? copy.retry : copy.regenerate}
          </Button>
        ) : null}
      </div>
      <p className={feedback ? "feedback" : "status-message"} role="status">{feedback}</p>
    </form>
  );
}
