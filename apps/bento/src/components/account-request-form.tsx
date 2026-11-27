"use client";

import { Button } from "@base-ui/react/button";
import { Input } from "@base-ui/react/input";
import { useActionState, useEffect, useId, useRef, useState } from "react";
import { accountRequestText, type AccountRequestKind, type AccountRequestState } from "@/lib/account-request";
import { text, type Locale } from "@/lib/locale";

export function AccountRequestForm({ action, kind, locale }: {
  action: (previous: AccountRequestState, form: FormData) => Promise<AccountRequestState>;
  kind: AccountRequestKind;
  locale: Locale;
}) {
  const [state, submit, pending] = useActionState(action, {});
  const [email, setEmail] = useState("");
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const errorRef = useRef<HTMLParagraphElement>(null);
  const prefix = useId();
  const errorId = `${prefix}-error`;
  const passwordHintId = `${prefix}-password-hint`;
  const copy = accountRequestText[locale];
  const shared = text[locale];
  const problem = pending ? undefined : state.problem;
  const received = state.received && !pending;

  useEffect(() => {
    if (pending || !state.problem) return;
    const target = state.problem === "email" ? emailRef : state.problem === "password" ? passwordRef : errorRef;
    target.current?.focus();
  }, [pending, state]);

  return <form className="stack" action={submit} noValidate>
    <div className="field">
      <label htmlFor={`${prefix}-email`}>{shared.email}</label>
      <Input ref={emailRef} id={`${prefix}-email`} className="input" name="email" type="email"
        required autoComplete="email" maxLength={254} value={email}
        onChange={(event) => setEmail(event.currentTarget.value)}
        aria-invalid={problem === "email" || undefined} aria-describedby={problem === "email" ? errorId : undefined} />
    </div>
    {kind === "register" ? <div className="field">
      <label htmlFor={`${prefix}-password`}>{shared.password}</label>
      <Input ref={passwordRef} id={`${prefix}-password`} className="input" name="password" type="password"
        required autoComplete="new-password" maxLength={72} aria-invalid={problem === "password" || undefined}
        aria-describedby={problem === "password" ? `${passwordHintId} ${errorId}` : passwordHintId} />
      <p id={passwordHintId}>{copy.passwordHint}</p>
    </div> : null}
    {problem ? <p ref={errorRef} tabIndex={-1} id={errorId} className="feedback error" role="alert">{copy[problem]}</p> : null}
    <div><Button className="button" type="submit" disabled={pending}>{pending ? copy.pending : copy[kind].submit}</Button></div>
    <p className={received ? "feedback" : "status-message"} role="status" aria-atomic="true">{received ? copy.received : null}</p>
  </form>;
}
