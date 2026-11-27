"use server";

import { revalidatePath } from "next/cache";
import { isLocale } from "@/lib/locale";
import { uuidPattern } from "@/lib/menu-values";
import { informationField, informationPath, validateInformation, type InformationState } from "@/lib/practical-info-management";
import { createSupabaseServerClient, getSupabaseUser } from "@/lib/supabase";

export async function saveInformation(locale: string, restaurantId: string, previous: InformationState,
  form: FormData): Promise<InformationState> {
  const { revision } = previous;
  if (!isLocale(locale) || !uuidPattern.test(restaurantId) || !Number.isSafeInteger(revision) || revision < 0) {
    return { revision, problem: "denied" };
  }
  const raw = form.get("practical_info");
  if (typeof raw !== "string" || raw.length > 12_000) return { revision, problem: "invalid", error: "invalid" };

  let input: unknown;
  try {
    input = JSON.parse(raw);
  } catch {
    return { revision, problem: "invalid", error: "invalid" };
  }
  const validated = validateInformation(input);
  if ("error" in validated) return { revision, problem: "invalid", ...validated };

  let savedRevision: unknown;
  try {
    const client = await createSupabaseServerClient({ requireWritableCookies: true });
    if (!await getSupabaseUser(client)) return { revision, problem: "signIn" };
    const { data, error } = await client.rpc("save_practical_info", {
      target_restaurant: restaurantId, expected_revision: revision, practical_info: validated.information,
    });
    if (error?.code === "22023") {
      const field = informationField(error.details ?? "");
      const errorName = field === "phone" || field === "website" || field === "timezone" || field === "address" ? field :
        field?.startsWith("day") && field !== "days" ? "hours" : "invalid";
      return { revision, problem: "invalid", field, error: errorName };
    }
    if (error) {
      const problem = error.code === "40001" ? "stale" : error.code === "42501" ? "denied" : "unknown";
      return { revision, problem };
    }
    savedRevision = data;
  } catch {
    return { revision, problem: "unknown" };
  }

  if (typeof savedRevision !== "number" || !Number.isSafeInteger(savedRevision) || savedRevision < revision) {
    return { revision, problem: "unknown" };
  }
  revalidatePath(`/${locale}${informationPath(restaurantId)}`);
  revalidatePath(`/${locale}/manage/${restaurantId}`);
  revalidatePath(`/${locale}/manage/${restaurantId}/preview`);
  return { revision: savedRevision, saved: true };
}
