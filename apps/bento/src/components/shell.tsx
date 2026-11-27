import Link from "next/link";
import type { MouseEventHandler, ReactNode } from "react";
import { text, type Locale } from "@/lib/locale";

export function Shell({
  children, locale, path, showManage = false, onSkip, fullPageLanguageSwitch = false,
}: {
  children: ReactNode; locale: Locale; path: string; showManage?: boolean;
  onSkip?: MouseEventHandler<HTMLAnchorElement>; fullPageLanguageSwitch?: boolean;
}) {
  const copy = text[locale];
  const LanguageLink = fullPageLanguageSwitch ? "a" : Link;
  return (
    <>
      <a className="skip-link" href="#content" onClick={onSkip}>{copy.skip}</a>
      <header className="shell site-header">
        <span className="brand">Bento</span>
        <nav className="nav" aria-label={copy.language}>
          <LanguageLink className="link" lang="fr" hrefLang="fr" href={`/fr${path}`} aria-current={locale === "fr" ? "page" : undefined}>Français</LanguageLink>
          <LanguageLink className="link" lang="en" hrefLang="en" href={`/en${path}`} aria-current={locale === "en" ? "page" : undefined}>English</LanguageLink>
        </nav>
        {showManage ? <Link className="link" href={`/${locale}/manage`}>{copy.manage}</Link> : null}
      </header>
      <main id="content" tabIndex={-1} className="shell stack">{children}</main>
    </>
  );
}

export function Notice({ title, message, locale, href }: { title: string; message: string; locale: Locale; href?: string }) {
  return (
    <section className="surface stack">
      <h1 className="page-heading">{title}</h1>
      <p className="intro">{message}</p>
      {href ? <p><a className="link" href={href}>{text[locale].reload}</a></p> : null}
    </section>
  );
}
