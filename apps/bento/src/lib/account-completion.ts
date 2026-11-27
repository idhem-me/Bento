export type AccountCompletion = "confirm" | "reset-password";

export type AccountCompletionState = {
  problem?: "link" | "password" | "mismatch" | "offline" | "reset-failed";
};

export const accountTokenPattern = /^[A-Za-z0-9_-]{32,128}$/;
export const minimumAccountPasswordLength = 8;

export const accountCompletionText = {
  fr: {
    confirmTitle: "Confirmer mon adresse e-mail",
    confirmIntro: "Confirmez votre adresse pour accéder à la gestion de votre carte.",
    resetTitle: "Choisir un nouveau mot de passe",
    resetIntro: "Choisissez un nouveau mot de passe, puis reconnectez-vous pour retrouver votre carte.",
    password: "Nouveau mot de passe",
    passwordConfirmation: "Confirmer le nouveau mot de passe",
    passwordHint: (minimum: number) => `Utilisez au moins ${minimum} caractères.`,
    resetSubmit: "Enregistrer le nouveau mot de passe",
    resend: "Redemander un e-mail de confirmation",
    recover: "Redemander un lien de réinitialisation",
    opening: "Ouverture du lien…",
    submitting: "Vérification en cours…",
    problems: {
      link: "Ce lien est invalide ou a expiré.",
      password: "Vérifiez la longueur du nouveau mot de passe.",
      mismatch: "Les deux mots de passe doivent correspondre.",
      offline: "La vérification est momentanément indisponible. Réessayez dans un instant.",
      "reset-failed": "Le nouveau mot de passe n’a pas pu être confirmé. Si vous ne pouvez pas vous connecter, redemandez un lien.",
    },
  },
  en: {
    confirmTitle: "Confirm my email address",
    confirmIntro: "Confirm your address to access your menu settings.",
    resetTitle: "Choose a new password",
    resetIntro: "Choose a new password, then sign in again to get back to your menu.",
    password: "New password",
    passwordConfirmation: "Confirm new password",
    passwordHint: (minimum: number) => `Use at least ${minimum} characters.`,
    resetSubmit: "Save new password",
    resend: "Request another confirmation email",
    recover: "Request another password reset link",
    opening: "Opening your link…",
    submitting: "Verifying…",
    problems: {
      link: "This link is invalid or has expired.",
      password: "Check the length of your new password.",
      mismatch: "The two passwords must match.",
      offline: "Verification is temporarily unavailable. Try again in a moment.",
      "reset-failed": "We could not confirm your new password. If you cannot sign in, request a new link.",
    },
  },
} as const;
