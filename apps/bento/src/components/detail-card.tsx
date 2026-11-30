import { Collapsible } from "@base-ui/react/collapsible";
import type { ReactNode } from "react";
import styles from "./detail-card.module.css";

export function DetailCard({ title, category, value, children }: {
  title: string; category: string; value: string; children: ReactNode;
}) {
  return <Collapsible.Root className={styles.card}>
    <h3><Collapsible.Trigger className={styles.trigger}>
      <span className={styles.category}>{category}</span>
      <span className={styles.title}>{title}</span>
      <span className={styles.footer}>{value}<span className={styles.mark} aria-hidden="true">+</span></span>
    </Collapsible.Trigger></h3>
    <Collapsible.Panel className={styles.panel}><div>{children}</div></Collapsible.Panel>
  </Collapsible.Root>;
}
