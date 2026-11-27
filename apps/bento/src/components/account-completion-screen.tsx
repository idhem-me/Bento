import { notFound } from "next/navigation";
import { completeAccount } from "@/app/account-completion-actions";
import { AccountCompletionForm } from "@/components/account-completion-form";
import type { AccountCompletion } from "@/lib/account-completion";
import { isLocale } from "@/lib/locale";

export function AccountCompletionScreen({ kind, locale }: { kind: AccountCompletion; locale: string }) {
  if (!isLocale(locale)) notFound();
  return <AccountCompletionForm action={completeAccount.bind(null, locale, kind)} kind={kind} locale={locale} />;
}
