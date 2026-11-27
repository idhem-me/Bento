const localSupabaseUrl = /^http:\/\/(?:127\.0\.0\.1|localhost):55321\/?$/;
const hostedSupabaseUrl = /^https:\/\/[a-z0-9]+\.supabase\.co\/?$/;
const localAccountOrigins = new Set(["http://localhost:3100", "http://127.0.0.1:3100", "http://127.0.0.1:43128"]);

export function supabaseRecipeTarget(url: string, approvedHostedUrl: string | undefined) {
  const approved = approvedHostedUrl?.trim();
  if (!approved) return localSupabaseUrl.test(url) ? "local" : null;
  return hostedSupabaseUrl.test(url) && hostedSupabaseUrl.test(approved) && url.replace(/\/$/, "") === approved.replace(/\/$/, "")
    ? "hosted" : null;
}

export function recipeAccountOrigin(origin: string | null, target: ReturnType<typeof supabaseRecipeTarget>,
  approvedHostedOrigin: string | null) {
  if (!origin) return null;
  if (target === "local") return localAccountOrigins.has(origin) ? origin : null;
  return target === "hosted" && origin.startsWith("https://") && origin === approvedHostedOrigin ? origin : null;
}
