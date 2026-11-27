import assert from "node:assert/strict";
import { test } from "node:test";
import { createAzureTranslator } from "../scripts/azure-translator.mjs";
import { processTranslationJob } from "../scripts/translation-worker.mjs";

const credentials = { key: "fictitious-test-key", region: "francecentral" };
const restaurantId = "00000000-0000-4000-8000-000000000101";
const job = { id: "fixture-id", token: "fixture-claim", source: "Velouté de courge", global_alert: true };

function translatorForStatus(status, payload, headers) {
  return createAzureTranslator({
    ...credentials,
    fetch: async () => Response.json(payload, { status, headers }),
  });
}

test("Azure uses the European host and sends only plain French text for English translation", async () => {
  let calls = 0;
  const translate = createAzureTranslator({
    ...credentials,
    fetch: async (endpoint, options) => {
      calls += 1;
      const url = new URL(endpoint);
      assert.equal(url.origin, "https://api-eur.cognitive.microsofttranslator.com");
      assert.equal(url.pathname, "/translate");
      assert.deepEqual(Object.fromEntries(url.searchParams), {
        "api-version": "3.0", from: "fr", to: "en", textType: "plain",
      });
      assert.equal(options.method, "POST");
      assert.ok(["manual", "error"].includes(options.redirect));
      assert.ok(options.signal instanceof AbortSignal);
      const headers = new Headers(options.headers);
      assert.match(headers.get("Content-Type"), /^application\/json/);
      assert.equal(headers.get("Ocp-Apim-Subscription-Key"), credentials.key);
      assert.equal(headers.get("Ocp-Apim-Subscription-Region"), credentials.region);
      assert.deepEqual(JSON.parse(options.body), [{ Text: job.source }]);
      return Response.json([{ translations: [{ text: "  Pumpkin soup  ", to: "en" }] }]);
    },
  });

  assert.deepEqual(await translate(job.source), { kind: "translated", text: "Pumpkin soup" });
  assert.equal(calls, 1);
});

test("a global Azure resource omits the region header while retaining the European endpoint", async () => {
  const translate = createAzureTranslator({
    ...credentials,
    region: "global",
    fetch: async (endpoint, { headers }) => {
      assert.equal(new URL(endpoint).hostname, "api-eur.cognitive.microsofttranslator.com");
      assert.equal(new Headers(headers).has("Ocp-Apim-Subscription-Region"), false);
      return Response.json([{ translations: [{ text: "Pumpkin soup", to: "en" }] }]);
    },
  });
  assert.deepEqual(await translate(job.source), { kind: "translated", text: "Pumpkin soup" });
});

test("Azure rejects incomplete configuration and invalid text before requesting the provider", async () => {
  let calls = 0;
  const fetch = async () => { calls += 1; };
  for (const configuration of [{ region: "eastus" }, { key: "" }, { key: "invalid\nheader" }]) {
    assert.throws(() => createAzureTranslator({ ...credentials, ...configuration, fetch }), /configuration/i);
  }

  const translate = createAzureTranslator({ ...credentials, fetch });
  for (const source of [undefined, " ", "Soupe\0", "\uD800"]) {
    assert.deepEqual(await translate(source), { kind: "invalid" });
  }
  assert.equal(calls, 0);
});

test("Azure distinguishes provider quota from refusal, failure, and rate limiting", async () => {
  const scenarios = [
    [302, {}, { location: "https://example.invalid/translate" }, { kind: "configuration" }],
    [400, { error: { code: 400005 } }, {}, { kind: "invalid" }],
    [400, { error: { code: 400003 } }, {}, { kind: "configuration" }],
    [401, {}, {}, { kind: "configuration" }],
    [403, { error: { code: 403001, message: "Fictitious provider detail" } }, {}, { kind: "quota" }],
    [403, { error: { code: 403000 } }, {}, { kind: "configuration" }],
    [413, {}, {}, { kind: "invalid" }],
    [429, {}, { "retry-after": "60" }, { kind: "retry", retryAfterMs: 60_000 }],
    [429, {}, { "retry-after": "86400" }, { kind: "retry" }],
    [503, {}, {}, { kind: "retry" }],
  ];
  for (const [status, payload, headers, expected] of scenarios) {
    assert.deepEqual(await translatorForStatus(status, payload, headers)(job.source), expected, `HTTP ${status}`);
  }

  const translate = createAzureTranslator({
    ...credentials,
    fetch: async () => { throw new DOMException("Fictitious transport detail", "TimeoutError"); },
  });
  assert.deepEqual(await translate(job.source), { kind: "retry" });
});

test("Azure rejects malformed JSON, ambiguous translations and a non-English result", async () => {
  const malformed = createAzureTranslator({ ...credentials, fetch: async () => new Response("invalid JSON") });
  assert.deepEqual(await malformed(job.source), { kind: "invalid" });

  const english = { text: "Pumpkin soup", to: "en" };
  const responses = [
    {},
    [{ translations: [english] }, { translations: [english] }],
    [{ translations: [english, english] }],
    [{ translations: [{ text: "Soupe", to: "fr" }] }],
    [{ translations: [{ text: "\t", to: "en" }] }],
    [{ translations: [{ text: "\uD800", to: "en" }] }],
  ];
  for (const response of responses) {
    assert.deepEqual(await translatorForStatus(200, response)(job.source), { kind: "invalid" });
  }
});

test("the scoped worker forwards the active lease and only the text to the adapter", async () => {
  const calls = [];
  let alerts = 0;
  const status = await processTranslationJob({
    restaurantId,
    rpc: async (name, args) => {
      calls.push([name, args]);
      return name === "claim_menu_translation_for_restaurant" ? job : true;
    },
    translate: async (...args) => {
      assert.deepEqual(args, [job.source]);
      return { kind: "translated", text: "Pumpkin soup" };
    },
    onAlert: () => { alerts += 1; },
  });

  assert.equal(status, "processed");
  assert.equal(alerts, 1);
  assert.deepEqual(calls, [
    ["claim_menu_translation_for_restaurant", { target_restaurant: restaurantId }],
    ["finish_menu_translation", { target_text: job.id, claim_token: job.token, translated_text: "Pumpkin soup" }],
  ]);
});

test("the worker never calls the adapter after an empty claim", async () => {
  const status = await processTranslationJob({
    rpc: async (name) => {
      assert.equal(name, "claim_menu_translation");
      return null;
    },
    translate: async () => assert.fail("The adapter must not be called"),
  });
  assert.equal(status, "empty");
});

test("the worker records retryable, invalid, quota, and configuration results with the correct lease", async () => {
  const scenarios = [
    ["retry", "retry"], ["invalid", "processed"], ["quota", "paused"], ["configuration", "paused"],
  ];
  for (const [kind, expected] of scenarios) {
    const calls = [];
    const result = await processTranslationJob({
      restaurantId,
      rpc: async (name, args) => {
        calls.push([name, args]);
        return name === "claim_menu_translation_for_restaurant" ? { ...job, global_alert: false } : false;
      },
      translate: async () => ({ kind }),
      onAlert: () => assert.fail("The quota warning must fire only on a crossing"),
    });
    assert.equal(result, expected);
    const lease = { target_text: job.id, claim_token: job.token };
    assert.deepEqual(calls, [
      ["claim_menu_translation_for_restaurant", { target_restaurant: restaurantId }],
      kind === "retry"
        ? ["finish_menu_translation", { ...lease, translated_text: null }]
        : ["fail_menu_translation", { ...lease, failure_kind: kind }],
    ]);
  }
});
