import { AccountCompletionScreen } from "@/components/account-completion-screen";

export default async function ResetPasswordPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <AccountCompletionScreen kind="reset-password" locale={locale} />;
}
