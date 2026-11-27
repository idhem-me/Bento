import { AccountCompletionScreen } from "@/components/account-completion-screen";

export default async function ConfirmAccountPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <AccountCompletionScreen kind="confirm" locale={locale} />;
}
