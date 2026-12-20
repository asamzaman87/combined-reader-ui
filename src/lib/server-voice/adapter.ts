/**
 * Disabled server-voice adapter for short previews.
 *
 * The upstream client in TTSGrove connects to Microsoft's Augloop service and
 * identifies itself as Clipchamp. Public commercial use, download permission
 * and capacity for this website have not been confirmed, so live synthesis
 * stays off. Device voices remain the playback option.
 *
 * Activation requires all of:
 * - written confirmation that public commercial synthesis and audio downloads
 *   are permitted for this site;
 * - AUGLOOP_SERVER_VOICE=enabled and AUGLOOP_COMMERCIAL_USE_CONFIRMED=yes;
 * - a shared quota store configured through AUGLOOP_QUOTA_URL and
 *   AUGLOOP_QUOTA_TOKEN, because serverless instances do not share memory.
 */

export const AUGLOOP_DESTINATION = "wss://augloop.svc.cloud.microsoft/";
export const MAX_PREVIEW_CHARS = 300;
export const MAX_PREVIEW_BYTES = 1200;
export const MAX_AUDIO_BYTES = 1_500_000;
export const MAX_CONCURRENT = 2;
export const DAILY_CHARACTER_QUOTA = 20_000;
export const REQUEST_TIMEOUT_MS = 20_000;

export const VOICE_ALLOWLIST = {
  "en-US-AvaMultilingualNeural": "en-US",
  "en-US-AndrewMultilingualNeural": "en-US",
  "en-GB-SoniaNeural": "en-GB",
} as const;

export const RATE_ALLOWLIST = new Set(["0.75", "1", "1.25", "1.5"]);

export type FailureCode =
  | "disabled"
  | "invalid_json"
  | "consent_required"
  | "empty_text"
  | "text_too_long"
  | "unsupported_voice"
  | "unsupported_locale"
  | "unsupported_rate"
  | "quota_unavailable"
  | "quota_exhausted"
  | "busy"
  | "cancelled"
  | "timeout"
  | "provider_restricted"
  | "provider_failed"
  | "invalid_audio";

export type PreviewRequest = {
  text?: unknown;
  voice?: unknown;
  locale?: unknown;
  rate?: unknown;
  consent?: unknown;
};

export type ValidPreview = {
  text: string;
  voice: keyof typeof VOICE_ALLOWLIST;
  locale: string;
  rate: string;
};

export type ValidationResult =
  | { ok: true; value: ValidPreview }
  | { ok: false; code: FailureCode; status: number };

export function serverVoiceEnabled(env: Record<string, string | undefined> = process.env) {
  if (env.AUGLOOP_KILL_SWITCH === "1") return false;
  return (
    env.AUGLOOP_SERVER_VOICE === "enabled" &&
    env.AUGLOOP_COMMERCIAL_USE_CONFIRMED === "yes" &&
    Boolean(env.AUGLOOP_QUOTA_URL && env.AUGLOOP_QUOTA_TOKEN)
  );
}

export function escapeSsml(text: string) {
  return text.replace(/["&'<>]/g, (character) => {
    switch (character) {
      case "<": return "&lt;";
      case ">": return "&gt;";
      case "&": return "&amp;";
      case "'": return "&apos;";
      default: return "&quot;";
    }
  });
}

export function validatePreview(body: PreviewRequest): ValidationResult {
  if (body.consent !== true) return { ok: false, code: "consent_required", status: 403 };
  if (typeof body.text !== "string" || !body.text.trim()) {
    return { ok: false, code: "empty_text", status: 400 };
  }
  const text = body.text.trim();
  if (text.length > MAX_PREVIEW_CHARS || new TextEncoder().encode(text).length > MAX_PREVIEW_BYTES) {
    return { ok: false, code: "text_too_long", status: 413 };
  }
  const voice = typeof body.voice === "string" ? body.voice : "en-US-AvaMultilingualNeural";
  if (!Object.prototype.hasOwnProperty.call(VOICE_ALLOWLIST, voice)) {
    return { ok: false, code: "unsupported_voice", status: 400 };
  }
  const allowedLocale = VOICE_ALLOWLIST[voice as keyof typeof VOICE_ALLOWLIST];
  const locale = typeof body.locale === "string" ? body.locale : allowedLocale;
  if (locale !== allowedLocale) return { ok: false, code: "unsupported_locale", status: 400 };
  const rate = body.rate === undefined ? "1" : String(body.rate);
  if (!RATE_ALLOWLIST.has(rate)) return { ok: false, code: "unsupported_rate", status: 400 };
  return { ok: true, value: { text, voice: voice as keyof typeof VOICE_ALLOWLIST, locale, rate } };
}

export function buildPreviewSsml(input: ValidPreview) {
  return (
    '<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="en-US">' +
    `<voice name="${input.voice}"><lang xml:lang="${input.locale}">` +
    `<prosody rate="${input.rate}">${escapeSsml(input.text)}</prosody>` +
    "</lang></voice></speak>"
  );
}

export function isMp3(bytes: Uint8Array) {
  if (bytes.length < 100 || bytes.length > MAX_AUDIO_BYTES) return false;
  if (bytes[0] === 0x49 && bytes[1] === 0x44 && bytes[2] === 0x33) return true;
  return bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0;
}

export type QuotaStore = {
  /** Atomically reserve characters and one concurrency slot in storage shared by all instances. */
  reserve(characters: number): Promise<"ok" | "quota_exhausted" | "busy" | "unavailable">;
  release(): Promise<void>;
};

export function unavailableQuota(): QuotaStore {
  return {
    async reserve() {
      return "unavailable";
    },
    async release() {},
  };
}

/** Remote counter. The service must implement atomic reserve and release operations. */
export function remoteQuota(url: string, token: string, fetcher: typeof fetch = fetch): QuotaStore {
  const call = async (action: "reserve" | "release", characters = 0) => {
    const response = await fetcher(url, {
      method: "POST",
      headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
      body: JSON.stringify({ action, characters, limit: DAILY_CHARACTER_QUOTA, concurrency: MAX_CONCURRENT }),
      cache: "no-store",
      signal: AbortSignal.timeout(3000),
    });
    if (!response.ok) return "unavailable";
    const data = (await response.json()) as { result?: string };
    return data.result ?? "unavailable";
  };
  return {
    async reserve(characters) {
      try {
        const result = await call("reserve", characters);
        return result === "ok" || result === "quota_exhausted" || result === "busy" ? result : "unavailable";
      } catch {
        return "unavailable";
      }
    },
    async release() {
      try {
        await call("release");
      } catch {
        // A failed release expires with the remote concurrency lease.
      }
    },
  };
}

export type Synthesizer = (input: ValidPreview, signal: AbortSignal) => Promise<Uint8Array>;

export type PreviewOutcome =
  | { ok: true; audio: Uint8Array }
  | { ok: false; code: FailureCode; status: number };

export async function synthesizePreview(options: {
  body: PreviewRequest;
  enabled: boolean;
  quota: QuotaStore;
  synthesize: Synthesizer;
  signal?: AbortSignal;
  timeoutMs?: number;
}): Promise<PreviewOutcome> {
  if (!options.enabled) return { ok: false, code: "disabled", status: 503 };
  const validated = validatePreview(options.body);
  if (!validated.ok) return validated;
  if (options.signal?.aborted) return { ok: false, code: "cancelled", status: 499 };

  const reserved = await options.quota.reserve(validated.value.text.length);
  if (reserved !== "ok") {
    const status = reserved === "quota_exhausted" ? 429 : reserved === "busy" ? 503 : 503;
    return { ok: false, code: reserved === "unavailable" ? "quota_unavailable" : reserved, status };
  }

  const controller = new AbortController();
  const abort = () => controller.abort();
  options.signal?.addEventListener("abort", abort, { once: true });
  const timer = setTimeout(() => controller.abort(), options.timeoutMs ?? REQUEST_TIMEOUT_MS);
  try {
    const audio = await Promise.race([
      options.synthesize(validated.value, controller.signal),
      new Promise<never>((_, reject) => {
        controller.signal.addEventListener("abort", () => reject(new Error(options.signal?.aborted ? "cancelled" : "timeout")), { once: true });
      }),
    ]);
    if (!isMp3(audio)) return { ok: false, code: "invalid_audio", status: 502 };
    return { ok: true, audio };
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message === "cancelled" || options.signal?.aborted) return { ok: false, code: "cancelled", status: 499 };
    if (message === "timeout") return { ok: false, code: "timeout", status: 504 };
    if (/restriction|401|403|forbidden|unauthorized/i.test(message)) {
      return { ok: false, code: "provider_restricted", status: 503 };
    }
    return { ok: false, code: "provider_failed", status: 502 };
  } finally {
    clearTimeout(timer);
    options.signal?.removeEventListener("abort", abort);
    await options.quota.release();
  }
}
