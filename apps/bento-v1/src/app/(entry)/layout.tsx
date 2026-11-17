import type { ReactNode } from "react";

export default function EntryLayout({ children }: { children: ReactNode }) {
  return <html lang="fr"><body>{children}</body></html>;
}
