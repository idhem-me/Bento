"use client";

import { Button } from "@base-ui/react/button";
import { Input } from "@base-ui/react/input";
import { useActionState, useEffect, useId, useRef, useState } from "react";
import { text, type Locale } from "@/lib/locale";
import type { OpeningSlot, PracticalInfo } from "@/lib/practical-info";
import { dayField, informationText, maxDailySlots, weekdays, type InformationField, type InformationState } from "@/lib/practical-info-management";

type SlotDraft = OpeningSlot & { key: string };
type DayState = "unset" | "closed" | "open";
type DayDraft = { day: number; state: DayState; slots: SlotDraft[] };
type Details = { address: string; phone: string; website: string; timezone: string };

function daysFrom(initial: PracticalInfo) {
  return weekdays.map((day): DayDraft => {
    const entry = initial.days.find((openingDay) => openingDay.day === day);
    return { day, state: entry?.state ?? "unset", slots: entry?.slots.map((slot, index) => ({ ...slot, key: `slot-${index}` })) ?? [] };
  });
}

export function InformationForm({ action, initial, revision, locale, timeZones, href, signIn }: {
  action: (state: InformationState, form: FormData) => Promise<InformationState>;
  initial: PracticalInfo;
  revision: number;
  locale: Locale;
  timeZones: string[];
  href: string;
  signIn: string;
}) {
  const [state, submit, pending] = useActionState(action, { revision });
  const [details, setDetails] = useState<Details>({
    address: initial.address ?? "", phone: initial.phone ?? "", website: initial.website ?? "", timezone: initial.timezone ?? "",
  });
  const [days, setDays] = useState(() => daysFrom(initial));
  const nextSlotKey = useRef(0);
  const requestedFocus = useRef<string | null>(null);
  const formId = useId();
  const copy = informationText[locale];
  const common = text[locale];
  const mustReload = state.problem === "stale" || state.problem === "unknown";
  const blocked = mustReload || state.problem === "denied" || state.problem === "signIn";
  const errorField = state.problem === "invalid" && !pending ? state.field : undefined;
  const errorText = state.problem && !pending ? {
    invalid: copy.errors[state.error ?? "invalid"], stale: copy.stale, unknown: copy.unknown, denied: common.denied,
    signIn: copy.signIn,
  }[state.problem] : undefined;
  const feedback = !state.problem && state.saved && !pending ? copy.saved : undefined;
  const errorId = `${formId}-error`;
  const payload = JSON.stringify({
    ...details,
    days: days.filter(({ state }) => state !== "unset").map(({ day, state, slots }) => ({
      day, state, slots: state === "closed" ? [] : slots.map(({ start, end, overnight }) => ({ start, end, overnight })),
    })),
  });

  useEffect(() => {
    if (!state.problem || pending) return;
    const target = errorField && document.getElementById(`${formId}-${errorField}`);
    (target || document.getElementById(errorId))?.focus();
  }, [errorField, errorId, formId, pending, state]);

  useEffect(() => {
    if (requestedFocus.current) {
      document.getElementById(requestedFocus.current)?.focus();
      requestedFocus.current = null;
    }
  }, [days]);

  function validation(field: InformationField) {
    const invalid = field === errorField;
    return { "aria-invalid": invalid || undefined, "aria-describedby": invalid ? errorId : undefined };
  }

  function field(fieldName: keyof Details) {
    return {
      id: `${formId}-${fieldName}`, disabled: pending, className: "input", value: details[fieldName],
      onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const value = event.currentTarget.value;
        setDetails((current) => ({ ...current, [fieldName]: value }));
      },
      ...validation(fieldName),
    };
  }

  function updateDay(day: number, update: (entry: DayDraft) => DayDraft) {
    setDays((current) => current.map((entry) => entry.day === day ? update(entry) : entry));
  }

  function newSlot(): SlotDraft {
    return { key: `new-${nextSlotKey.current++}`, start: "", end: "", overnight: false };
  }

  function changeDay(entry: DayDraft, state: DayState) {
    const slot = state === "open" && entry.slots.length === 0 ? newSlot() : undefined;
    updateDay(entry.day, (current) => ({ ...current, state, slots: slot ? [slot] : current.slots }));
  }

  function updateSlot(day: number, key: string, update: Partial<OpeningSlot>) {
    updateDay(day, (entry) => ({ ...entry, slots: entry.slots.map((slot) => slot.key === key ? { ...slot, ...update } : slot) }));
  }

  function addSlot(day: number, dayId: string) {
    const slot = newSlot();
    requestedFocus.current = `${dayId}-${slot.key}-start`;
    updateDay(day, (entry) => ({ ...entry, slots: [...entry.slots, slot] }));
  }

  function removeSlot(day: DayDraft, index: number, dayId: string) {
    const neighbor = day.slots[index + 1] ?? day.slots[index - 1];
    requestedFocus.current = neighbor ? `${dayId}-${neighbor.key}-start` : dayId;
    updateDay(day.day, (entry) => ({ ...entry, slots: entry.slots.filter((slot) => slot.key !== day.slots[index].key) }));
  }

  function fieldError(fieldName: InformationField) {
    return errorText && errorField === fieldName ? (
      <p className="feedback error" id={errorId} role="alert">{errorText}</p>
    ) : null;
  }

  return (
    <form className="stack" action={submit} noValidate onSubmit={(event) => {
      if (pending || blocked) event.preventDefault();
    }}>
      <input type="hidden" name="practical_info" value={payload} />
      <section className="surface stack">
        <h2>{copy.contact}</h2>
        <div className="field">
          <label htmlFor={`${formId}-address`}>{copy.address}</label>
          <textarea {...field("address")} />
          {fieldError("address")}
        </div>
        <div className="grid">
          <div className="field">
            <label htmlFor={`${formId}-phone`}>{copy.phone}</label>
            <Input type="tel" {...field("phone")} />
            {fieldError("phone")}
          </div>
          <div className="field">
            <label htmlFor={`${formId}-website`}>{copy.website}</label>
            <Input type="url" {...field("website")} />
            {fieldError("website")}
          </div>
        </div>
      </section>
      <section className="surface stack" id={`${formId}-days`} tabIndex={-1}>
        <div className="field">
          <h2>{copy.hours}</h2>
          <p>{copy.hoursHint}</p>
          {fieldError("days")}
        </div>
        <div className="field">
          <label htmlFor={`${formId}-timezone`}>{copy.timezone}</label>
          <span className="select-wrap"><select {...field("timezone")}>
            <option value="">{copy.timezoneMissing}</option>
            {timeZones.map((zone) => <option key={zone} value={zone}>{zone}</option>)}
          </select></span>
          {fieldError("timezone")}
        </div>
        {days.map((day) => {
          const dayName = copy.weekdays[day.day - 1];
          const dayKey = dayField(day.day);
          const dayId = `${formId}-${dayKey}`;
          return (
            <fieldset className="option-fieldset stack" key={day.day}>
              <legend>{dayName}</legend>
              <div className="field">
                <label htmlFor={dayId}>{copy.dayState}</label>
                <span className="select-wrap"><select id={dayId} className="input" value={day.state} disabled={pending}
                  onChange={(event) => changeDay(day, event.currentTarget.value as DayState)} {...validation(dayKey)}>
                  <option value="unset">{copy.unset}</option>
                  <option value="closed">{copy.closed}</option>
                  <option value="open">{copy.open}</option>
                </select></span>
                {fieldError(dayKey)}
              </div>
              {day.state === "open" ? (
                <div className="stack">
                  {day.slots.map((slot, index) => {
                    const slotId = `${dayId}-${slot.key}`;
                    return (
                      <fieldset className="option-fieldset field" key={slot.key}>
                        <legend>{copy.slot} {index + 1}</legend>
                        <div className="grid">
                          <div className="field">
                            <label htmlFor={`${slotId}-start`}>{copy.start}</label>
                            <Input id={`${slotId}-start`} className="input" type="time" value={slot.start} disabled={pending}
                              onChange={(event) => updateSlot(day.day, slot.key, { start: event.currentTarget.value })} />
                          </div>
                          <div className="field">
                            <label htmlFor={`${slotId}-end`}>{copy.end}</label>
                            <Input id={`${slotId}-end`} className="input" type="time" value={slot.end} disabled={pending}
                              onChange={(event) => updateSlot(day.day, slot.key, { end: event.currentTarget.value })} />
                          </div>
                        </div>
                        <label className="service-choice">
                          <input type="checkbox" checked={slot.overnight} disabled={pending}
                            onChange={(event) => updateSlot(day.day, slot.key, { overnight: event.currentTarget.checked })} />
                          {copy.overnight}
                        </label>
                        {day.slots.length > 1 ? (
                          <div><Button type="button" className="button-secondary" disabled={pending}
                            aria-label={`${copy.remove} ${index + 1} (${dayName})`} onClick={() => removeSlot(day, index, dayId)}>
                            {copy.remove}
                          </Button></div>
                        ) : null}
                      </fieldset>
                    );
                  })}
                  {day.slots.length < maxDailySlots ? (
                    <div><Button type="button" className="button-secondary" disabled={pending} onClick={() => addSlot(day.day, dayId)}>
                      {copy.add}
                    </Button></div>
                  ) : null}
                </div>
              ) : null}
            </fieldset>
          );
        })}
      </section>
      {errorText && !errorField ? (
        <div className="feedback error" id={errorId} role="alert" tabIndex={-1}>
          <p>{errorText}</p>
          {mustReload ? <><p>{copy.keepInput}</p><p><a className="link" href={href}>{common.reload}</a></p></> : null}
          {state.problem === "signIn" ? <p><a className="link" href={signIn}>{common.login}</a></p> : null}
        </div>
      ) : null}
      <div className="row">
        <Button type="submit" className="button" aria-disabled={pending || blocked || undefined}>
          {pending ? common.saving : copy.save}
        </Button>
      </div>
      <p className={feedback ? "feedback" : "status-message"} role="status">{feedback}</p>
    </form>
  );
}
