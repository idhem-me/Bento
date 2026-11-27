import "server-only";

export function isAutomaticTranslationEnabled() {
  return process.env.BENTO_TRANSLATION_MODE === "automatic";
}
