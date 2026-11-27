export async function processTranslationJob({ rpc, translate, restaurantId, onAlert, onRetry }) {
  const job = restaurantId === undefined
    ? await rpc("claim_menu_translation", {})
    : await rpc("claim_menu_translation_for_restaurant", { target_restaurant: restaurantId });
  if (!job) return "empty";
  if (job.global_alert) onAlert?.();

  const lease = { target_text: job.id, claim_token: job.token };
  let outcome;
  try {
    outcome = await translate(job.source);
  } catch {
    // The provider may have received the request. Preserve the character reservation.
    outcome = { kind: "retry" };
  }

  switch (outcome?.kind) {
    case "translated":
      await rpc("finish_menu_translation", { ...lease, translated_text: outcome.text });
      return "processed";
    case "retry":
      await rpc("finish_menu_translation", { ...lease, translated_text: null });
      onRetry?.(outcome.retryAfterMs);
      return "retry";
    case "configuration":
    case "quota":
      await rpc("fail_menu_translation", { ...lease, failure_kind: outcome.kind });
      return "paused";
    default:
      await rpc("fail_menu_translation", { ...lease, failure_kind: "invalid" });
      return "processed";
  }
}
