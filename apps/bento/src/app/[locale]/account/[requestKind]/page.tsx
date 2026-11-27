import Link from "next/link";
import { notFound } from "next/navigation";
import { requestAccountEmail } from "@/app/account-request-actions";
import { AccountRequestForm } from "@/components/account-request-form";
import { Shell } from "@/components/shell";
import { accountRequestText, isAccountRequestKind, withAccountResume } from "@/lib/account-request";
import { isLocale } from "@/lib/locale";
import { manageReturnPath } from "@/lib/menu-values";

export default async function AccountRequestPage({ params, searchParams }: {
  params: Promise<{ locale: string; requestKind: string }>;
  searchParams: Promise<{ resume?: string | string[] }>;
}) {
  const { locale, requestKind } = await params;
  if (!isLocale(locale) || !isAccountRequestKind(requestKind)) notFound();
  const resume = manageReturnPath((await searchParams).resume);
  const copy = accountRequestText[locale];
  const flow = copy[requestKind];
  const path = withAccountResume(`/account/${requestKind}`, resume);

  return <Shell locale={locale} path={path}>
    <section className="surface stack">
      <h1 className="page-heading">{flow.title}</h1>
      <p className="intro">{flow.intro}</p>
      <AccountRequestForm action={requestAccountEmail.bind(null, locale, requestKind, resume)} kind={requestKind} locale={locale} />
      <div className="row">
        <Link className="link" href={`/${locale}${withAccountResume("/manage", resume)}`}>{copy.login}</Link>
        {requestKind === "register" ? <Link className="link" href={`/${locale}${withAccountResume("/account/resend", resume)}`}>{copy.resend.title}</Link> : null}
      </div>
    </section>
  </Shell>;
}
