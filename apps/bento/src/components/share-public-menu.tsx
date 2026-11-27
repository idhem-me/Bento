"use client";

import { Button } from "@base-ui/react/button";
import { Input } from "@base-ui/react/input";
import Link from "next/link";
import { useId, useState } from "react";
import { text, type Locale } from "@/lib/locale";

const copy = {
  fr: {
    address: "Adresse de la carte", action: "Copier le lien", copied: "Lien copié.",
    failed: "Copie impossible. Sélectionnez et copiez le lien.",
    unavailable: "L’adresse complète à partager est indisponible.",
  },
  en: {
    address: "Public menu URL", action: "Copy link", copied: "Link copied.",
    failed: "Could not copy. Select and copy the link.",
    unavailable: "The full URL for sharing is unavailable.",
  },
} as const;

export function SharePublicMenu({ locale, path, url }: { locale: Locale; path: string; url: string | null }) {
  const id = useId();
  const labels = copy[locale];
  const [result, setResult] = useState<"copied" | "failed" | null>(null);

  async function copyLink() {
    if (!url) return;
    setResult(null);
    try {
      await navigator.clipboard.writeText(url);
      setResult("copied");
    } catch {
      setResult("failed");
    }
  }

  return <div className="field">
    {url ? <>
      <label htmlFor={id}>{labels.address}</label>
      <Input className="input" id={id} readOnly value={url} dir="ltr" spellCheck={false}
        onFocus={(event) => event.currentTarget.select()} />
    </> : <p>{labels.unavailable}</p>}
    <div className="row">
      <Link className="link" href={url ?? path}>{text[locale].open}</Link>
      {url ? <Button className="button-secondary" type="button" onClick={copyLink}>{labels.action}</Button> : null}
    </div>
    <p className={result === "failed" ? "feedback error" : result ? "feedback" : "status-message"}
      role="status" aria-atomic="true">{result ? labels[result] : null}</p>
  </div>;
}
