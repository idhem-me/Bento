import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { updateTranslation } from "@/app/translation-actions";
import { Notice, Shell } from "@/components/shell";
import { TranslationForm } from "@/components/translation-form";
import { catalogueText, isLocale, text } from "@/lib/locale";
import { uuidPattern } from "@/lib/menu-values";
import { createSupabaseServerClient, getSupabaseUser, isSupabaseConfigured } from "@/lib/supabase";
import { isAutomaticTranslationEnabled } from "@/lib/translation-mode";
import { translationsPath, translationText, type MenuTranslation } from "@/lib/translations";

export const dynamic = "force-dynamic";

async function loadTranslations(restaurantId: string, signIn: string) {
  if (!isSupabaseConfigured()) return { problem: "configured" } as const;
  try {
    const client = await createSupabaseServerClient();
    const user = await getSupabaseUser(client);
    if (user) {
      const { data, error } = await client.rpc("read_menu_translations", { target_restaurant: restaurantId });
      if (error) return { problem: error.code === "42501" ? "missingDraftHint" : "offline" } as const;
      if (!Array.isArray(data)) return { problem: "offline" } as const;
      return { translations: data as MenuTranslation[] };
    }
  } catch {
    return { problem: "offline" } as const;
  }
  redirect(signIn);
}

export default async function TranslationsPage({ params }: {
  params: Promise<{ locale: string; restaurantId: string }>;
}) {
  const { locale, restaurantId } = await params;
  if (!isLocale(locale) || !uuidPattern.test(restaurantId)) notFound();
  const path = translationsPath(restaurantId);
  const href = `/${locale}${path}`;
  const manage = `/${locale}/manage`;
  const signIn = `${manage}?resume=${encodeURIComponent(path)}`;
  const copy = translationText[locale];
  const common = text[locale];
  const automatic = isAutomaticTranslationEnabled();
  const result = await loadTranslations(restaurantId, signIn);
  if (!result.translations) return (
    <Shell locale={locale} path={path} showManage>
      <Notice title={copy.unavailable} message={common[result.problem]} locale={locale}
        href={result.problem === "offline" ? href : undefined} />
    </Shell>
  );

  return (
    <Shell locale={locale} path={path} showManage>
      <section className="surface stack">
        <h1 className="page-heading">{copy.title}</h1>
        <p className="intro">{automatic ? copy.intro : copy.manualIntro}</p>
        <div className="row">
          <Link className="link" href={`${manage}/${restaurantId}/catalogue`}>{catalogueText[locale].title}</Link>
          {automatic && result.translations.length > 0 ? <a className="link" href={href}>{copy.refresh}</a> : null}
        </div>
      </section>
      {result.translations.length === 0 ? <p className="notice">{copy.empty}</p> : null}
      {result.translations.map((translation) => {
        const { id, kind, field, revision } = translation;
        const heading = `translation-${id}`;
        const status = automatic ? translation.status
          : translation.needs_review ? "needs_review"
          : translation.english ? "manualEntered" : "manualMissing";
        return (
          <section className="surface stack" key={id} aria-labelledby={heading}>
            <div className="field">
              <h2 id={heading}>{copy.fieldTitles[kind][field]}</h2>
              {field === "description" ? <p lang="fr">{translation.item_name}</p> : null}
              <p>
                <strong>{translation.is_published ? copy.published : copy.draft}</strong>
                {" · "}<span>{copy[status]}</span>
                {translation.needs_review && status !== "needs_review" ? <> · <span>{copy.needs_review}</span></> : null}
              </p>
              {automatic && translation.processing && translation.english ? <p>{copy.replacing}</p> : null}
              <p>{translation.is_published ? copy.liveHint : copy.draftHint}</p>
            </div>
            <TranslationForm action={updateTranslation.bind(null, locale, restaurantId, { id, field, revision })}
              locale={locale} translation={translation} automatic={automatic} reload={`${href}#${heading}`} signIn={signIn} />
          </section>
        );
      })}
    </Shell>
  );
}
