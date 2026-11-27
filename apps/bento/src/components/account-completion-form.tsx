"use client";

import { Button } from "@base-ui/react/button";
import { Input } from "@base-ui/react/input";
import Link from "next/link";
import { useActionState, useEffect, useId, useRef, useSyncExternalStore, type MouseEvent } from "react";
import { Shell } from "@/components/shell";
import {
  accountCompletionText, accountTokenPattern, minimumAccountPasswordLength, type AccountCompletion, type AccountCompletionState,
} from "@/lib/account-completion";
import { text, type Locale } from "@/lib/locale";

function subscribeToHash(callback: () => void) {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
}

function tokenFromHash() {
  const params = new URLSearchParams(window.location.hash.slice(1));
  const values = params.getAll("token_hash");
  return values.length === 1 && accountTokenPattern.test(values[0]) ? values[0] : null;
}

function beforeHydration() {
  return undefined;
}

type CompletionProps = {
  action: (previous: AccountCompletionState, form: FormData) => Promise<AccountCompletionState>;
  kind: AccountCompletion;
  locale: Locale;
};

export function AccountCompletionForm({ action, kind, locale }: CompletionProps) {
  const token = useSyncExternalStore<string | null | undefined>(subscribeToHash, tokenFromHash, beforeHydration);
  const copy = accountCompletionText[locale];
  const confirming = kind === "confirm";
  const fragment = token ? `#${new URLSearchParams({ token_hash: token })}` : "";

  function skipToContent(event: MouseEvent<HTMLAnchorElement>) {
    const content = document.getElementById("content");
    if (!content) return;
    event.preventDefault();
    content.focus();
  }

  return <Shell locale={locale} path={`/account/${kind}${fragment}`} onSkip={skipToContent} fullPageLanguageSwitch>
    <section className="surface stack">
      <h1 className="page-heading">{confirming ? copy.confirmTitle : copy.resetTitle}</h1>
      <p className="intro">{confirming ? copy.confirmIntro : copy.resetIntro}</p>
      <CompleteWithToken key={token ?? "no-token"} action={action} kind={kind} locale={locale} token={token} />
    </section>
  </Shell>;
}

function CompleteWithToken({ action, kind, locale, token }: CompletionProps & { token: string | null | undefined }) {
  const [state, submit, pending] = useActionState(action, {});
  const copy = accountCompletionText[locale];
  const prefix = useId();
  const errorRef = useRef<HTMLParagraphElement>(null);
  const problem = pending ? undefined : state.problem ?? (token === null ? "link" : undefined);
  const canSubmit = token && problem !== "link" && problem !== "reset-failed";
  const confirming = kind === "confirm";
  const requestPath = confirming ? "resend" : "forgot-password";
  const errorId = `${prefix}-error`;
  const hintId = `${prefix}-hint`;
  const passwordId = `${prefix}-password`;
  const confirmationId = `${prefix}-confirmation`;

  useEffect(() => {
    if (!state.problem || pending) return;
    if (state.problem === "password") document.getElementById(passwordId)?.focus();
    else if (state.problem === "mismatch") document.getElementById(confirmationId)?.focus();
    else errorRef.current?.focus();
  }, [confirmationId, passwordId, pending, state]);

  return <>
    {token === undefined ? <p role="status">{copy.opening}</p> : null}
    {problem ? <p ref={errorRef} id={errorId} role="alert" tabIndex={-1} className="feedback error">
      {copy.problems[problem]}
    </p> : null}
    {canSubmit ? <form action={submit} className="stack">
      <input type="hidden" name="token_hash" value={token} />
      {!confirming ? <>
        <div className="field">
          <label htmlFor={passwordId}>{copy.password}</label>
          <Input id={passwordId} name="password" type="password" autoComplete="new-password"
            required minLength={minimumAccountPasswordLength} maxLength={72} className="input"
            aria-describedby={problem === "password" ? `${hintId} ${errorId}` : hintId}
            aria-invalid={problem === "password" || undefined} />
          <p id={hintId}>{copy.passwordHint(minimumAccountPasswordLength)}</p>
        </div>
        <div className="field">
          <label htmlFor={confirmationId}>{copy.passwordConfirmation}</label>
          <Input id={confirmationId} name="password_confirmation" type="password" autoComplete="new-password"
            required minLength={minimumAccountPasswordLength} maxLength={72} className="input"
            aria-describedby={problem === "mismatch" ? errorId : undefined}
            aria-invalid={problem === "mismatch" || undefined} />
        </div>
      </> : null}
      <div className="row">
        <Button type="submit" className="button" disabled={pending}>
          {confirming ? copy.confirmTitle : copy.resetSubmit}
        </Button>
      </div>
      <p role="status" className="status-message">{pending ? copy.submitting : null}</p>
    </form> : null}
    <div className="row">
      <Link className="link" href={`/${locale}/account/${requestPath}`}>{confirming ? copy.resend : copy.recover}</Link>
      <Link className="link" href={`/${locale}/manage`}>{text[locale].manage}</Link>
    </div>
  </>;
}
