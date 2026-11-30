"use client";

import { Popover } from "@base-ui/react/popover";
import { Select } from "@base-ui/react/select";
import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import type { Locale } from "@/lib/locale";
import styles from "./ds-pickers.module.css";

type FieldProps = {
  id: string;
  label: string;
  name?: string;
  disabled?: boolean;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
};

type SelectProps<Value extends string> = FieldProps & {
  value: Value;
  options: { value: Value; label: string }[];
  onValueChange: (value: Value) => void;
};

export function DsSelect<Value extends string>({ id, label, name, value, options, onValueChange, disabled, ...aria }: SelectProps<Value>) {
  return <div className="field">
    <label htmlFor={id} id={id + "-label"}>{label}</label>
    <Select.Root<Value> id={id} name={name} value={value} items={options} disabled={disabled}
      onValueChange={next => { if (next !== null) onValueChange(next); }}>
      <Select.Trigger className={`input ${styles.trigger}`} aria-labelledby={id + "-label"} {...aria}>
        <Select.Value /><Select.Icon className={styles.chevron}>
          <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false">
            <path d="m4 6 4 4 4-4" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Positioner className={styles.positioner} align="start" alignItemWithTrigger={false}>
          <Select.Popup className={styles.popup}>
            <Select.List className={styles.list}>
              {options.map(option => <Select.Item key={option.value} value={option.value} className={styles.option}>
                <Select.ItemText>{option.label}</Select.ItemText>
                <Select.ItemIndicator className={styles.check} aria-hidden="true">✓</Select.ItemIndicator>
              </Select.Item>)}
            </Select.List>
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
  </div>;
}

const calendarCopy = {
  fr: { prompt: "Choisir une date", previous: "Mois précédent", next: "Mois suivant", today: "Aujourd’hui", clear: "Effacer" },
  en: { prompt: "Choose a date", previous: "Previous month", next: "Next month", today: "Today", clear: "Clear" },
};

function dateKey(date: Date) {
  return [date.getFullYear().toString().padStart(4, "0"), String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0")].join("-");
}

// Local noon keeps a calendar date independent of UTC offsets and daylight-saving changes.
function atDay(date: Date, day: number, months = 0) {
  return new Date(date.getFullYear(), date.getMonth() + months, day, 12);
}

function shiftMonth(date: Date, months: number) {
  const lastDay = atDay(date, 0, months + 1).getDate();
  return atDay(date, Math.min(lastDay, date.getDate()), months);
}

type DatePickerProps = FieldProps & {
  locale: Locale;
  /** Local calendar date in YYYY-MM-DD format, or an empty string. */
  value: string;
  onValueChange: (value: string) => void;
};

export function DatePicker({ locale, value, onValueChange, id, name, label, disabled, ...aria }: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const [cursor, setCursor] = useState<Date | null>(null);
  const activeDay = useRef<HTMLButtonElement>(null);
  const focusAfterNavigation = useRef(false);
  const copy = calendarCopy[locale];
  const selected = value ? new Date(value + "T12:00:00") : null;
  const language = locale === "fr" ? "fr-FR" : "en-GB";
  const fullDate = new Intl.DateTimeFormat(language, { dateStyle: "full" });

  useLayoutEffect(() => {
    if (focusAfterNavigation.current) {
      activeDay.current?.focus();
      focusAfterNavigation.current = false;
    }
  }, [cursor]);

  function choose(next: string) {
    onValueChange(next);
    setOpen(false);
  }

  function navigate(event: KeyboardEvent<HTMLButtonElement>, date: Date) {
    const weekday = (date.getDay() + 6) % 7;
    const offsets: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7, Home: -weekday, End: 6 - weekday };
    let next: Date;
    if (event.key === "PageUp" || event.key === "PageDown") {
      next = shiftMonth(date, (event.key === "PageDown" ? 1 : -1) * (event.shiftKey ? 12 : 1));
    } else if (Object.hasOwn(offsets, event.key)) {
      next = atDay(date, date.getDate() + offsets[event.key]);
    } else return;
    event.preventDefault();
    if (dateKey(next) === dateKey(date)) return;
    focusAfterNavigation.current = true;
    setCursor(next);
  }

  const firstDay = cursor ? atDay(cursor, 1) : null;
  const leading = firstDay ? (firstDay.getDay() + 6) % 7 : 0;
  const weeks = cursor ? Math.ceil((leading + atDay(cursor, 0, 1).getDate()) / 7) : 0;
  return <div className="field">
    <label id={id + "-label"} htmlFor={id}>{label}</label>
    {name && <input type="hidden" name={name} value={value} disabled={disabled} />}
    <Popover.Root open={open} onOpenChange={next => {
      if (next) setCursor(selected ?? new Date());
      setOpen(next);
    }}>
      <Popover.Trigger id={id} className={`input ${styles.trigger}`} disabled={disabled} {...aria}
        aria-labelledby={id + "-label " + id + "-value"}>
        <span id={id + "-value"}>{selected ? selected.toLocaleDateString(language, {dateStyle: "medium"}) : copy.prompt}</span>
        <svg className={styles.calendarIcon} aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <rect x="3" y="5" width="18" height="16" rx="3" /><path d="M7 3v5m10-5v5M3 11h18" />
        </svg>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner align="start" className={styles.positioner}>
          <Popover.Popup className={`${styles.popup} ${styles.calendar}`} initialFocus={activeDay} aria-label={label}>
            {cursor && firstDay && <>
              <div className={styles.monthHeader}>
                <button type="button" className={styles.monthButton} aria-label={copy.previous}
                  onClick={() => setCursor(shiftMonth(cursor, -1))}>‹</button>
                <span id={id + "-month"} aria-live="polite">{cursor.toLocaleDateString(language, { month: "long", year: "numeric" })}</span>
                <button type="button" className={styles.monthButton} aria-label={copy.next}
                  onClick={() => setCursor(shiftMonth(cursor, 1))}>›</button>
              </div>
              <table className={styles.month} role="grid" aria-labelledby={id + "-month"}>
                <thead><tr>{Array.from({length: 7}, (_, col) => {
                  const day = atDay(firstDay, 1 - leading + col);
                  return <th key={col} scope="col" abbr={day.toLocaleDateString(language, {weekday: "long"})}>
                    {day.toLocaleDateString(language, {weekday: "short"})}</th>;
                })}</tr></thead>
                <tbody>{Array.from({length: weeks}, (_, week) => <tr key={week}>
                  {Array.from({length: 7}, (_, col) => {
                    const day = atDay(firstDay, 1 - leading + 7 * week + col);
                    if (day.getMonth() !== cursor.getMonth()) return <td key={col} />;
                    const key = dateKey(day);
                    const active = day.getDate() === cursor.getDate();
                    return <td key={col} aria-selected={key === value}>
                      <button type="button" ref={active ? activeDay : undefined} tabIndex={active ? 0 : -1}
                        className={styles.day} aria-label={fullDate.format(day)} aria-current={key === dateKey(new Date()) ? "date" : undefined}
                        onKeyDown={event => navigate(event, day)} onClick={() => choose(key)}>{day.getDate()}</button>
                    </td>;
                  })}
                </tr>)}</tbody>
              </table>
              <div className={styles.calendarFooter}>
                <button type="button" className={styles.textButton} onClick={() => choose(dateKey(new Date()))}>{copy.today}</button>
                {value && <button type="button" className={styles.textButton} onClick={() => choose("")}>{copy.clear}</button>}
              </div>
            </>}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  </div>;
}

export function PickerSamples({ locale }: { locale: Locale }) {
  const id = useId();
  const [category, setCategory] = useState("mains");
  const [date, setDate] = useState("");
  const fr = locale === "fr";
  return <div className="stack">
    <DsSelect id={id + "-select"} value={category} onValueChange={setCategory} label={fr ? "Catégorie" : "Category"}
      options={[{ value: "starters", label: fr ? "Entrées" : "Starters" }, { value: "mains", label: fr ? "Plats" : "Mains" }, { value: "desserts", label: "Desserts" }]} />
    <DatePicker id={id + "-date"} label="Date" locale={locale} value={date} onValueChange={setDate} />
  </div>;
}
