import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import ts from "typescript";

const source = await readFile(new URL("../src/lib/server-voice/adapter.ts", import.meta.url), "utf8");
const registrySource = await readFile(new URL("../src/lib/server-voice/voice-registry.ts", import.meta.url), "utf8");
const registryCompiled = ts.transpileModule(registrySource, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const registryUrl = `data:text/javascript;base64,${Buffer.from(registryCompiled).toString("base64")}`;
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText.replaceAll('"./voice-registry"', JSON.stringify(registryUrl));
const adapter = await import(`data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`);

const fixture = new Uint8Array(256);
fixture.set([0x49, 0x44, 0x33, 4, 0, 0]);

function quota(result = "ok") {
  let active = 0;
  let released = 0;
  return {
    active: () => active,
    released: () => released,
    async reserve() {
      if (result !== "ok") return result;
      active += 1;
      return "ok";
    },
    async release() {
      active -= 1;
      released += 1;
    },
  };
}

const request = { text: "The last ferry left the island at dusk.", voice: "en-US-AvaMultilingualNeural" };
assert.equal(adapter.validatePreview(request).ok, true, "generation request needs no separate consent flag");
let calls = 0;
const synthesize = async () => {
  calls += 1;
  return fixture;
};

let result = await adapter.synthesizePreview({ body: request, enabled: false, quota: quota(), synthesize });
assert.equal(result.code, "disabled");
assert.equal(calls, 0);

assert.equal(adapter.serverVoiceEnabled({}), true);
assert.equal(adapter.serverVoiceEnabled({ AUGLOOP_SERVER_VOICE: "disabled" }), false);
assert.equal(adapter.serverVoiceEnabled({ AUGLOOP_KILL_SWITCH: "1" }), false);
assert.equal(adapter.serverVoiceEnabled({
  AUGLOOP_SERVER_VOICE: "enabled",
  AUGLOOP_COMMERCIAL_USE_CONFIRMED: "yes",
  AUGLOOP_QUOTA_URL: "https://quota.example",
  AUGLOOP_QUOTA_TOKEN: "fixture",
  AUGLOOP_KILL_SWITCH: "1",
}), false);

const cases = [
  [{ ...request, text: "   " }, "empty_text"],
  [{ ...request, text: "a".repeat(5001) }, "text_too_long"],
  [{ ...request, text: "界".repeat(5000) + "界" }, "text_too_long"],
  [{ ...request, voice: "unknown" }, "unsupported_voice"],
  [{ ...request, locale: "fr-FR" }, "unsupported_locale"],
  [{ ...request, rate: "9" }, "unsupported_rate"],
];
for (const [body, code] of cases) {
  assert.equal(adapter.validatePreview(body).code, code, code);
}

const multilingual = adapter.validatePreview({ ...request, text: "Bonjour, Nina. 你好。¿Dónde está el ferry?" });
assert.equal(multilingual.ok, true);
assert.match(adapter.buildPreviewSsml({ text: `<voice name="x">& "'`, voice: "en-US-AvaMultilingualNeural", locale: "en-US", rate: "1" }), /&lt;voice name=&quot;x&quot;&gt;&amp; &quot;&apos;/);
assert.doesNotMatch(adapter.escapeSsml("<break/>"), /</);

result = await adapter.synthesizePreview({ body: request, enabled: true, quota: quota(), synthesize });
assert.equal(result.ok, true);
assert.equal(adapter.isMp3(result.audio), true);

for (const [state, code] of [["quota_exhausted", "quota_exhausted"], ["busy", "busy"], ["unavailable", "quota_unavailable"]]) {
  result = await adapter.synthesizePreview({ body: request, enabled: true, quota: quota(state), synthesize });
  assert.equal(result.code, code);
}

const shared = quota();
result = await adapter.synthesizePreview({
  body: request,
  enabled: true,
  quota: shared,
  synthesize: async () => { throw new Error("Annotation restriction: 403"); },
});
assert.equal(result.code, "provider_restricted");
assert.equal(shared.released(), 1);

result = await adapter.synthesizePreview({
  body: request,
  enabled: true,
  quota: quota(),
  synthesize: async () => new Uint8Array(20),
});
assert.equal(result.code, "invalid_audio");

result = await adapter.synthesizePreview({
  body: request,
  enabled: true,
  quota: quota(),
  timeoutMs: 20,
  synthesize: () => new Promise(() => {}),
});
assert.equal(result.code, "timeout");

const cancelled = new AbortController();
const pending = adapter.synthesizePreview({
  body: request,
  enabled: true,
  quota: quota(),
  signal: cancelled.signal,
  synthesize: () => new Promise(() => {}),
});
cancelled.abort();
assert.equal((await pending).code, "cancelled");

const concurrentQuota = (() => {
  let active = 0;
  return {
    async reserve() {
      if (active >= adapter.MAX_CONCURRENT) return "busy";
      active += 1;
      return "ok";
    },
    async release() { active -= 1; },
  };
})();
const slow = () => new Promise((resolve) => setTimeout(() => resolve(fixture), 30));
const concurrent = await Promise.all([1, 2, 3].map(() => adapter.synthesizePreview({
  body: request, enabled: true, quota: concurrentQuota, synthesize: slow,
})));
assert.equal(concurrent.filter((item) => item.ok).length, 2);
assert.equal(concurrent.filter((item) => item.code === "busy").length, 1);

console.log("server voice adapter fixture tests passed");

const localQuota = adapter.instanceQuota({ day: "", characters: 0, active: 0, clients: new Map() });
assert.equal(await localQuota.reserve(10, "client-a"), "ok");
assert.equal(await localQuota.reserve(10, "client-b"), "ok");
assert.equal(await localQuota.reserve(10, "client-c"), "busy");
await localQuota.release();
assert.equal(await localQuota.reserve(10, "client-c"), "ok");
for (let i = 0; i < adapter.CLIENT_REQUESTS_PER_MINUTE - 1; i += 1) {
  await localQuota.release();
  await localQuota.reserve(1, "client-a");
}
await localQuota.release();
assert.equal(await localQuota.reserve(1, "client-a"), "rate_limited");
const exhausted = adapter.instanceQuota({ day: new Date().toISOString().slice(0, 10), characters: adapter.DAILY_CHARACTER_QUOTA, active: 0, clients: new Map() });
assert.equal(await exhausted.reserve(1, "fresh"), "quota_exhausted");
assert.equal(adapter.configuredQuota({}).reserve instanceof Function, true);
console.log("server voice quota tests passed");

// Multilingual registry: allowed voices keep their own locale; mismatches are rejected.
{
  const spanish = adapter.validatePreview({ text: "El tren sale a las ocho.", voice: "es-MX-BeatrizNeural" });
  assert.equal(spanish.ok, true);
  assert.equal(spanish.value.locale, "es-MX");
  const arabic = adapter.validatePreview({ text: "مرحبا", voice: "ar-EG-SalmaNeural", locale: "ar-EG" });
  assert.equal(arabic.ok, true);
  assert.equal(adapter.validatePreview({ text: "مرحبا", voice: "ar-EG-SalmaNeural", locale: "ar-SA" }).code, "unsupported_locale");
  assert.equal(adapter.validatePreview({ text: "Hello", voice: "es-MX-UnknownNeural" }).code, "unsupported_voice");
  assert.equal(adapter.validatePreview({ text: "Hello", voice: "__proto__" }).code, "unsupported_voice");
  assert.equal(adapter.validatePreview({ text: "Hello", voice: "constructor" }).code, "unsupported_voice");
  const styled = adapter.validatePreview({ text: "Hello", voice: "en-US-AriaNeural", style: "terrified" });
  assert.equal(styled.ok, true);
  assert.match(adapter.buildPreviewSsml(styled.value), /mstts:express-as style="terrified"/);
  assert.equal(adapter.validatePreview({ text: "Hello", voice: "en-US-AvaMultilingualNeural", style: "terrified" }).code, "unsupported_style");
  assert.equal(adapter.validatePreview({ text: "Hello", voice: "en-US-AriaNeural", style: 'x"><break' }).code, "unsupported_style");
  assert.equal(adapter.validatePreview({ text: "Hello", voice: "en-US-ChristopherNeural", pitch: "-10%" }).ok, true);
  assert.equal(adapter.validatePreview({ text: "Hello", voice: "en-US-ChristopherNeural", pitch: "-90%" }).code, "unsupported_pitch");
  const english = adapter.validatePreview({ text: "The last ferry left the island at dusk.", voice: "en-GB-SoniaNeural" });
  assert.equal(english.ok, true);
  assert.equal(english.value.locale, "en-GB");
  console.log("Voice registry checks passed");
}
