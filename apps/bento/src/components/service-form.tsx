"use client";

import { Button } from "@base-ui/react/button";
import { Input } from "@base-ui/react/input";
import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { useActionState, useEffect, useId, useRef, useState } from "react";
import type { FormState } from "@/lib/draft-form";
import { serviceText, text, type Locale } from "@/lib/locale";
import { editEuroPrice } from "@/lib/menu-values";

type ServiceField = { kind: "price"; current: number } |
  { kind: "availability"; current: boolean } | { kind: "visibility"; current: boolean };

function PriceField({ id, current, locale, invalid, pending }: {
  id: string; current: number; locale: Locale; invalid: boolean; pending: boolean;
}) {
  const [value, setValue] = useState(() => editEuroPrice(current, locale));
  return (
    <div className="field">
      <label htmlFor={`${id}-price`}>{text[locale].price}</label>
      <Input id={`${id}-price`} name="price" className="input" inputMode="decimal" required readOnly={pending}
        value={value} onChange={(event) => setValue(event.currentTarget.value)}
        aria-invalid={invalid || undefined} aria-describedby={`${id}-hint${invalid ? ` ${id}-error` : ""}`} />
      <p id={`${id}-hint`}>{text[locale].priceHint}</p>
    </div>
  );
}

function VisibilityField({ id, current, locale, pending }: {
  id: string; current: boolean; locale: Locale; pending: boolean;
}) {
  const [value, setValue] = useState<"show" | "hide">(current ? "show" : "hide");
  const copy = serviceText[locale];
  return (
    <fieldset className="option-fieldset">
      <legend id={`${id}-legend`}>{copy.visibility}</legend>
      <RadioGroup className="field" name="soldOutVisibility" value={value} onValueChange={setValue}
        aria-labelledby={`${id}-legend`} required disabled={pending}>
        {(["show", "hide"] as const).map((option) => (
          <label className="service-choice" key={option}>
            <Radio.Root className="service-radio" value={option} aria-labelledby={`${id}-${option}`}>
              <Radio.Indicator className="service-radio-indicator" />
            </Radio.Root>
            <span id={`${id}-${option}`}>{copy[option]}</span>
          </label>
        ))}
      </RadioGroup>
    </fieldset>
  );
}

export function ServiceForm({ action, locale, reload, control }: {
  action: (state: FormState, form: FormData) => Promise<FormState>;
  locale: Locale; reload: string; control: ServiceField;
}) {
  const [state, submit, pending] = useActionState(action, {});
  const id = useId();
  const alert = useRef<HTMLDivElement>(null);
  const copy = serviceText[locale];
  const common = text[locale];
  const invalidPrice = state.problem === "invalidPrice";
  const reloadNeeded = state.problem === "staleService" || state.problem === "unknownService";
  const label = control.kind === "price" ? copy.savePrice : control.kind === "visibility" ? copy.saveVisibility :
    control.current ? copy.markSoldOut : copy.restore;
  const success = control.kind === "price" ? copy.priceSaved : control.kind === "visibility" ? copy.visibilitySaved :
    copy.availabilitySaved;
  const showSuccess = state.updated && !pending;

  useEffect(() => {
    if (state.problem && !pending) {
      (invalidPrice ? document.getElementById(`${id}-price`) : alert.current)?.focus();
    }
  }, [id, invalidPrice, pending, state]);

  return (
    <form action={submit} className="field" onSubmit={(event) => {
      if (pending || reloadNeeded) event.preventDefault();
    }}>
      {control.kind === "price" ? <PriceField key={control.current} id={id} current={control.current}
        locale={locale} invalid={invalidPrice} pending={pending} /> : null}
      {control.kind === "visibility" ? <VisibilityField key={String(control.current)} id={id}
        current={control.current} locale={locale} pending={pending} /> : null}
      {state.problem && !pending ? <div className="feedback error" id={`${id}-error`} role="alert" tabIndex={-1} ref={alert}>
        {common[state.problem]}
        {reloadNeeded ? <p><a className="link" href={reload}>{common.reload}</a></p> : null}
      </div> : null}
      <div><Button className="button-secondary" type="submit" aria-disabled={pending || undefined} disabled={reloadNeeded}>
        {pending ? common.saving : label}
      </Button></div>
      <p className={showSuccess ? "feedback" : "status-message"} role="status">{showSuccess ? success : null}</p>
    </form>
  );
}
