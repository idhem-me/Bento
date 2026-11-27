const endpoint = "https://api-eur.cognitive.microsofttranslator.com/translate?api-version=3.0&from=fr&to=en&textType=plain";
const resourceRegions = new Set(["francecentral", "westeurope", "global"]);
const invalidInputCodes = new Set([400005, 400020, 400050, 400077]);
const requestTimeoutMs = 20_000;
const maxRetryAfterMs = 120_000;

function retryAfterMs(response) {
  const header = response.headers.get("retry-after")?.trim();
  if (!header) return undefined;

  const wait = /^[0-9]+$/.test(header) ? Number(header) * 1_000 : Date.parse(header) - Date.now();
  return Number.isFinite(wait) && wait > 0 && wait <= maxRetryAfterMs ? wait : undefined;
}

export function createAzureTranslator({ key, region, fetch: request = globalThis.fetch } = {}) {
  if (typeof key !== "string" || !/^[\x21-\x7e]{1,256}$/.test(key) ||
    !resourceRegions.has(region) || typeof request !== "function") {
    throw new Error("Invalid Azure Translator configuration.");
  }

  return async function translate(source) {
    if (typeof source !== "string" || !source.trim() || !source.isWellFormed() || source.includes("\0")) {
      return { kind: "invalid" };
    }

    const signal = AbortSignal.timeout(requestTimeoutMs);
    let response;
    try {
      response = await request(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json; charset=UTF-8",
          "Ocp-Apim-Subscription-Key": key,
          ...(region === "global" ? {} : { "Ocp-Apim-Subscription-Region": region }),
        },
        body: JSON.stringify([{ Text: source }]),
        redirect: "manual",
        signal,
      });
    } catch {
      return { kind: "retry" };
    }

    if (response.status === 408 || response.status === 429 || response.status >= 500) {
      const wait = retryAfterMs(response);
      await response.body?.cancel().catch(() => {});
      return wait === undefined ? { kind: "retry" } : { kind: "retry", retryAfterMs: wait };
    }

    if (response.status !== 200 && response.status !== 400 && response.status !== 403) {
      await response.body?.cancel().catch(() => {});
      return { kind: response.status === 413 || response.ok ? "invalid" : "configuration" };
    }

    let payload;
    try {
      payload = await response.json();
    } catch {
      if (signal.aborted) return { kind: "retry" };
      return { kind: response.status === 200 ? "invalid" : "configuration" };
    }

    if (response.status === 403) {
      return { kind: payload?.error?.code === 403001 ? "quota" : "configuration" };
    }
    if (response.status === 400) {
      return { kind: invalidInputCodes.has(payload?.error?.code) ? "invalid" : "configuration" };
    }

    const translations = Array.isArray(payload) && payload.length === 1 ? payload[0]?.translations : null;
    const translation = Array.isArray(translations) && translations.length === 1 ? translations[0] : null;
    const text = typeof translation?.text === "string" ? translation.text.trim() : "";
    return translation?.to === "en" && text && text.isWellFormed() && !text.includes("\0") && [...text].length <= 8_000
      ? { kind: "translated", text }
      : { kind: "invalid" };
  };
}
