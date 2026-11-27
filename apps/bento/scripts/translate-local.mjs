import { createHash } from "node:crypto";
import { setTimeout as delay } from "node:timers/promises";
import { createAzureTranslator } from "./azure-translator.mjs";
import { processTranslationJob } from "./translation-worker.mjs";

const simulatedTranslations = new Map([
  ["Entrées", "Starters"],
  ["Plats", "Main dishes"],
  ["Desserts", "Desserts"],
  ["Soupe du jour", "Soup of the day"],
  ["Velouté de courge", "Pumpkin soup"],
  ["Formule midi", "Lunch set menu"],
]);

function simulate(source) {
  const example = simulatedTranslations.get(source);
  if (example) return { kind: "translated", text: example };
  const reference = createHash("sha256").update(source).digest("hex").slice(0, 8);
  return { kind: "translated", text: `Simulated translation (${reference})` };
}

// Exact source fields from the PREP-03 fictitious quality corpus.
const azureRecipeSources = new Set([
  "À partager",
  "Œufs en meurette, sauce au vin rouge",
  "Bavette à l'échalote",
  "Magret de canard rosé, jus au thym",
  "Moelleux au chocolat, cœur coulant",
  "Une entrée et un plat au choix. Dessert en supplément.",
  "Peut contenir des traces de fruits à coque.",
  "Sauce servie à part sur demande.",
  "Fermeture exceptionnelle lundi soir.",
  "Soupe de courge",
  "Soupe de courge et gingembre",
]);

const apiKey = process.env.BENTO_LOCAL_SUPABASE_SECRET_KEY?.trim();
const args = process.argv.slice(2);
const once = args.includes("--once");
const azure = args.includes("--azure");
const validArgs = args.length === Number(once) + Number(azure) && (!azure || once);

async function rpc(name, data) {
  const response = await fetch(`http://127.0.0.1:55321/rest/v1/rpc/${name}`, {
    method: "POST",
    headers: { apikey: apiKey, "Content-Type": "application/json" },
    body: JSON.stringify(data),
    redirect: "error",
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`${name}: HTTP ${response.status}`);
  return response.status === 204 ? null : response.json();
}

async function work(translate, restaurantId) {
  while (true) {
    const result = await processTranslationJob({
      rpc, translate, restaurantId,
      onAlert: () => console.warn("Translation usage reached 80% of the Bento monthly limit."),
      onRetry: (wait) => {
        if (Number.isFinite(wait)) console.warn(`Provider retry delay: ${Math.ceil(wait / 1_000)} seconds.`);
      },
    });
    if (result === "empty") {
      if (once) return;
      await delay(2_000);
    }
    if (result === "paused" || (result === "retry" && azure)) {
      console.error("Azure translation stopped. Check the provider and the translation status before restarting.");
      process.exitCode = 1;
      return;
    }
  }
}

async function main() {
  if (!validArgs) {
    console.error("Usage: npm run translate:local [-- --once | -- --azure --once]");
    process.exitCode = 1;
    return;
  }
  if (!apiKey?.startsWith("sb_secret_")) {
    console.error("Set BENTO_LOCAL_SUPABASE_SECRET_KEY to the secret key from the local stack.");
    process.exitCode = 1;
    return;
  }

  let restaurantId;
  let translate = simulate;
  if (azure) {
    restaurantId = process.env.BENTO_AZURE_TRANSLATOR_RESTAURANT_ID?.trim();
    if (!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(restaurantId ?? "")) {
      console.error("Set BENTO_AZURE_TRANSLATOR_RESTAURANT_ID to the dedicated local recipe restaurant.");
      process.exitCode = 1;
      return;
    }
    try {
      const provider = createAzureTranslator({
        key: process.env.BENTO_AZURE_TRANSLATOR_KEY,
        region: process.env.BENTO_AZURE_TRANSLATOR_REGION,
      });
      translate = (source) => azureRecipeSources.has(source) ? provider(source) : { kind: "invalid" };
    } catch {
      console.error("Check the Azure Translator key and resource region for the Europe endpoint.");
      process.exitCode = 1;
      return;
    }
  }

  while (true) {
    try {
      await work(translate, restaurantId);
      break;
    } catch {
      console.error("Local translation worker could not complete a Supabase request.");
      if (once) {
        process.exitCode = 1;
        break;
      }
      await delay(5_000);
    }
  }
}

await main();
