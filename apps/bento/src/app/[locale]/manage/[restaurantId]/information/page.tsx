import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { saveInformation } from "@/app/information-actions";
import { DraftPhotoEditor } from "@/components/draft-photo-editor";
import { InformationForm } from "@/components/information-form";
import { Notice, Shell } from "@/components/shell";
import { isLocale, text } from "@/lib/locale";
import { uuidPattern } from "@/lib/menu-values";
import type { PracticalInfo } from "@/lib/practical-info";
import { informationPath, informationText } from "@/lib/practical-info-management";
import { createSupabaseServerClient, getSupabaseUser, isSupabaseConfigured } from "@/lib/supabase";

type InformationRecord = { draft_revision: number; practical_info: PracticalInfo };

export const dynamic = "force-dynamic";

async function loadInformation(restaurantId: string, signIn: string) {
  if (!isSupabaseConfigured()) return { problem: "configured" } as const;
  try {
    const client = await createSupabaseServerClient();
    const user = await getSupabaseUser(client);
    if (user) {
      const { data, error } = await client.from("restaurants").select("draft_revision,practical_info")
        .eq("id", restaurantId).eq("owner_id", user.id).maybeSingle<InformationRecord>();
      if (error) return { problem: "offline" } as const;
      return data ? { information: data } : { problem: "missingDraftHint" } as const;
    }
  } catch {
    return { problem: "offline" } as const;
  }
  redirect(signIn);
}

export default async function InformationPage({ params }: { params: Promise<{ locale: string; restaurantId: string }> }) {
  const { locale, restaurantId } = await params;
  if (!isLocale(locale) || !uuidPattern.test(restaurantId)) notFound();
  const path = informationPath(restaurantId);
  const href = `/${locale}${path}`;
  const management = `/${locale}/manage/${restaurantId}`;
  const signIn = `/${locale}/manage?resume=${encodeURIComponent(path)}`;
  const copy = informationText[locale];
  const common = text[locale];
  const result = await loadInformation(restaurantId, signIn);
  if (!result.information) {
    return <Shell locale={locale} path={path} showManage>
      <Notice title={copy.unavailable} message={common[result.problem]} locale={locale}
        href={result.problem === "offline" ? href : undefined} />
    </Shell>;
  }

  const { draft_revision, practical_info } = result.information;
  const zones = new Set(["UTC", ...Intl.supportedValuesOf("timeZone")]);
  if (practical_info.timezone) zones.add(practical_info.timezone);
  return (
    <Shell locale={locale} path={path} showManage>
      <section className="surface stack">
        <h1 className="page-heading">{copy.title}</h1>
        <p className="intro">{copy.intro}</p>
        <div className="row">
          <Link className="link" href={management}>{copy.back}</Link>
          <Link className="link" href={`${management}/preview`}>{common.preview}</Link>
        </div>
      </section>
      <InformationForm action={saveInformation.bind(null, locale, restaurantId)} initial={practical_info}
        revision={draft_revision} locale={locale} timeZones={[...zones].sort()} href={href} signIn={signIn} />
      <DraftPhotoEditor locale={locale} target={{ restaurantId, dishId: null, revision: draft_revision, href }} signIn={signIn} />
    </Shell>
  );
}
