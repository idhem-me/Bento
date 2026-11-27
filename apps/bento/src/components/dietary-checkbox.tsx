"use client";

import { Checkbox } from "@base-ui/react/checkbox";
import styles from "./dietary-checkbox.module.css";

export function DietaryCheckbox({ id, label, ...checkbox }: {
  id: string;
  label: string;
  name?: string;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <label className={styles.option} htmlFor={id} data-disabled={checkbox.disabled || undefined}>
      <Checkbox.Root {...checkbox} id={id} aria-labelledby={`${id}-label`} className={styles.control}>
        <Checkbox.Indicator className={styles.indicator}>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path fill="currentColor" d="M6.3 11.6 2.8 8.1l1.1-1.1 2.4 2.4 5.8-5.8 1.1 1.1z" />
          </svg>
        </Checkbox.Indicator>
      </Checkbox.Root>
      <span id={`${id}-label`}>{label}</span>
    </label>
  );
}
