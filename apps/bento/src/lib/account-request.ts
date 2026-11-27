import type { Locale } from "./locale";
import { manageReturnPath } from "./menu-values";

export type AccountRequestKind = "register" | "forgot-password" | "resend";

export type AccountRequestState = {
  received?: true;
  problem?: "email" | "password" | "unavailable";
};

export function isAccountRequestKind(value: string): value is AccountRequestKind {
  return value === "register" || value === "forgot-password" || value === "resend";
}

export function withAccountResume(path: string, value: unknown): string {
  const resume = manageReturnPath(value);
  return resume === "/manage" ? path : `${path}?${new URLSearchParams({ resume })}`;
}

export const accountRequestText = {
  fr: {
    register: {
      title: "Créer un compte",
      intro: "Confirmez votre adresse e-mail pour accéder à la gestion de votre carte.",
      submit: "Créer le compte",
    },
    "forgot-password": {
      title: "Mot de passe oublié",
      intro: "Saisissez l’adresse e-mail utilisée pour votre compte Bento.",
      submit: "Envoyer le lien de réinitialisation",
    },
    resend: {
      title: "Renvoyer la confirmation",
      intro: "Saisissez l’adresse e-mail utilisée pour créer votre compte Bento.",
      submit: "Renvoyer le lien de confirmation",
    },
    login: "Retour à la connexion",
    received: "Si un message peut être envoyé à cette adresse, vous recevrez un e-mail. Vérifiez aussi vos courriers indésirables. Si aucun message n’arrive, patientez quelques minutes avant de réessayer.",
    pending: "Envoi en cours…",
    email: "Saisissez une adresse e-mail valide.",
    password: "Saisissez un mot de passe d’au moins 8 caractères. Si le mot de passe est très long, raccourcissez-le.",
    passwordHint: "Utilisez au moins 8 caractères.",
    unavailable: "Le service d’envoi est indisponible. Réessayez plus tard.",
    confirmed: "Adresse e-mail confirmée. Vous pouvez vous connecter.",
    passwordReset: "Mot de passe modifié. Connectez-vous avec votre nouveau mot de passe.",
  },
  en: {
    register: {
      title: "Create an account",
      intro: "Confirm your email address to start managing your menu.",
      submit: "Create account",
    },
    "forgot-password": {
      title: "Forgot password",
      intro: "Enter the email address you used for your Bento account.",
      submit: "Send reset link",
    },
    resend: {
      title: "Resend confirmation",
      intro: "Enter the email address you used to create your Bento account.",
      submit: "Resend confirmation link",
    },
    login: "Back to sign-in",
    received: "If we can send an email to this address, you’ll receive a message. Check your spam folder too. If nothing arrives, wait a few minutes before trying again.",
    pending: "Sending…",
    email: "Enter a valid email address.",
    password: "Enter a password with at least 8 characters. Shorten it if it is very long.",
    passwordHint: "Use at least 8 characters.",
    unavailable: "The email service is unavailable. Try again later.",
    confirmed: "Email address confirmed. You can sign in.",
    passwordReset: "Password changed. Sign in with your new password.",
  },
} as const satisfies Record<Locale, unknown>;
