"use client";

import { Drawer } from "@base-ui/react/drawer";
import { useId, useState, type ReactNode } from "react";
import { DietaryCheckbox } from "@/components/dietary-checkbox";
import type { Locale } from "@/lib/locale";
import styles from "./ds-mobile.module.css";
import { ContentSegmentIndicator } from "./segment-indicator";

const icons = {
  grid: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>,
  controls: <><path d="M4 7h3m5 0h8M4 17h9m5 0h2" /><circle cx="9.5" cy="7" r="2.5" /><circle cx="15.5" cy="17" r="2.5" /></>,
  layers: <><path d="m3 8 9-5 9 5-9 5zM3 12l9 5 9-5M3 16l9 5 9-5" /></>,
  type: <><path d="M3 6V4h14v2M10 4v16m-3 0h6M15 11h7m-3.5 0v9" /></>,
};

export type BottomNavigationItem = { href: string; label: string; icon: keyof typeof icons };

export function BottomNavigation({ label, items, activeHref }: {
  label: string;
  items: readonly BottomNavigationItem[];
  activeHref: string;
}) {
  return <nav aria-label={label} className={`segment-bar ${styles.navigation}`}>
    <ContentSegmentIndicator activeHref={activeHref} />
    {items.map(item => <a key={item.href} className={styles.destination} href={item.href}
      aria-current={item.href === activeHref ? "location" : undefined}>
      <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7">{icons[item.icon]}</svg>
      <span>{item.label}</span>
    </a>)}
  </nav>;
}

export function BottomSheet({ trigger, title, description, closeLabel, children, onOpenChange }: {
  trigger: string;
  title: string;
  description?: string;
  closeLabel: string;
  children: ReactNode;
  onOpenChange?: (open: boolean) => void;
}) {
  return <Drawer.Root onOpenChange={onOpenChange}>
    <Drawer.Trigger className={`button-secondary ${styles.fullWidth}`}>{trigger}</Drawer.Trigger>
    <Drawer.Portal>
      <Drawer.Backdrop className={styles.backdrop} />
      <Drawer.Viewport className={styles.viewport}>
        <Drawer.Popup className={styles.sheet}>
          <div className={styles.handle} aria-hidden="true" />
          <Drawer.Content className={styles.content}>
            <div className={styles.heading}>
              <Drawer.Title className={styles.title}>{title}</Drawer.Title>
              <Drawer.Close className={styles.dismiss} aria-label={closeLabel}>
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                  strokeLinecap="round" strokeWidth="1.7"><path d="m6 6 12 12M18 6 6 18" /></svg>
              </Drawer.Close>
            </div>
            {description && <Drawer.Description className={styles.description}>{description}</Drawer.Description>}
            {children}
          </Drawer.Content>
        </Drawer.Popup>
      </Drawer.Viewport>
    </Drawer.Portal>
  </Drawer.Root>;
}

export function MobileSamples({ locale }: { locale: Locale }) {
  const fr = locale === "fr";
  const id = useId();
  const options = fr ? ["Végétarien", "Végétalien"] : ["Vegetarian", "Vegan"];
  const [applied, setApplied] = useState<boolean[]>([false, false]);
  const [draft, setDraft] = useState(applied);
  const active = options.filter((_, index) => applied[index]);
  return <div className={styles.samples}>
    <h3>{fr ? "Panneau inférieur" : "Bottom sheet"}</h3>
    <BottomSheet trigger={fr ? "Ouvrir les filtres" : "Open filters"} title={fr ? "Filtres alimentaires" : "Dietary filters"}
      closeLabel={fr ? "Fermer" : "Close"} onOpenChange={open => { if (open) setDraft(applied); }}>
      <div className={styles.options}>{options.map((label, index) =>
        <DietaryCheckbox key={label} id={`${id}-${index}`} label={label} checked={draft[index]}
          onCheckedChange={checked => setDraft(previous => previous.map((value, i) => i === index ? checked : value))} />)}</div>
      <Drawer.Close className={`button ${styles.fullWidth}`} onClick={() => setApplied(draft)}>
        {fr ? "Appliquer les filtres" : "Apply filters"}
      </Drawer.Close>
    </BottomSheet>
    <p className={styles.summary} role="status">{active.length ? active.join(" · ") : fr ? "Aucun filtre actif" : "No active filters"}</p>
  </div>;
}
