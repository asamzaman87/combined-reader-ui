import { PITCH_ALLOWLIST, VOICE_ALLOWLIST } from "./voice-registry";

export { VOICE_ALLOWLIST };

/**
 * Server-voice adapter for Microsoft Augloop synthesis.
 *
 * The site owner confirmed permission to use Augloop on this website.
 * The client connects to Microsoft's Augloop service. Device voices remain
 * available as a local option chosen by the visitor.
 *
 * AUGLOOP_KILL_SWITCH=1 disables server synthesis.
 * Optional shared quota service: AUGLOOP_QUOTA_URL and AUGLOOP_QUOTA_TOKEN.
 * Without that service, limits are enforced in the memory of each server instance.
 */

export const AUGLOOP_DESTINATION = "wss://augloop.svc.cloud.microsoft/";
export const MAX_PREVIEW_CHARS = 5000;
export const MAX_PREVIEW_BYTES = 15_000;
export const MAX_AUDIO_BYTES = 4_000_000;
export const MAX_CONCURRENT = 2;
export const DAILY_CHARACTER_QUOTA = 200_000;
export const REQUEST_TIMEOUT_MS = 45_000;
export const CLIENT_REQUESTS_PER_MINUTE = 8;
export const CHUNK_BYTES = 2400;

export const VOICE_LOCALES: Record<string, string> = Object.fromEntries(
  Object.entries(VOICE_ALLOWLIST).map(([voice, entry]) => [voice, entry.locale]),
);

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
  | "unsupported_style"
  | "unsupported_pitch"
  | "quota_unavailable"
  | "quota_exhausted"
  | "rate_limited"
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
  style?: unknown;
  pitch?: unknown;
  consent?: unknown;
};

export type ValidPreview = {
  text: string;
  voice: string;
  locale: string;
  rate: string;
  style?: string;
  pitch?: string;
};

export type ValidationResult =
  | { ok: true; value: ValidPreview }
  | { ok: false; code: FailureCode; status: number };

export function serverVoiceEnabled(env: Record<string, string | undefined> = process.env) {
  if (env.AUGLOOP_KILL_SWITCH === "1") return false;
  if (env.AUGLOOP_SERVER_VOICE === "disabled") return false;
  return true;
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
  const entry = VOICE_ALLOWLIST[voice];
  const allowedLocale = entry.locale;
  const locale = typeof body.locale === "string" ? body.locale : allowedLocale;
  if (locale !== allowedLocale) return { ok: false, code: "unsupported_locale", status: 400 };
  const rate = body.rate === undefined ? "1" : String(body.rate);
  if (!RATE_ALLOWLIST.has(rate)) return { ok: false, code: "unsupported_rate", status: 400 };
  const style = body.style === undefined || body.style === "" ? undefined : String(body.style);
  if (style !== undefined && !entry.styles.includes(style)) return { ok: false, code: "unsupported_style", status: 400 };
  const pitch = body.pitch === undefined || body.pitch === "" ? "default" : String(body.pitch);
  if (!PITCH_ALLOWLIST.has(pitch)) return { ok: false, code: "unsupported_pitch", status: 400 };
  return { ok: true, value: { text, voice, locale, rate, ...(style ? { style } : {}), pitch } };
}

export function buildPreviewSsml(input: ValidPreview) {
  return (
    '<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xmlns:mstts="https://www.w3.org/2001/mstts" xml:lang="en-US">' +
    `<voice name="${input.voice}"><lang xml:lang="${input.locale}">` +
    (input.style ? `<mstts:express-as style="${input.style}">` : "") +
    `<prosody rate="${input.rate}" pitch="${input.pitch && input.pitch !== "default" ? input.pitch : "default"}">${escapeSsml(input.text)}</prosody>` +
    (input.style ? "</mstts:express-as>" : "") +
    "</lang></voice></speak>"
  );
}

export function isMp3(bytes: Uint8Array) {
  if (bytes.length < 100 || bytes.length > MAX_AUDIO_BYTES) return false;
  if (bytes[0] === 0x49 && bytes[1] === 0x44 && bytes[2] === 0x33) return true;
  return bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0;
}

export type QuotaStore = {
  reserve(characters: number, client?: string): Promise<"ok" | "quota_exhausted" | "busy" | "unavailable" | "rate_limited">;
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

type InstanceState = {
  day: string;
  characters: number;
  active: number;
  clients: Map<string, number[]>;
};

const instanceState: InstanceState = { day: "", characters: 0, active: 0, clients: new Map() };

/** Limits held in this server instance. They are not shared with other instances. */
export function instanceQuota(state: InstanceState = instanceState, now: () => number = Date.now): QuotaStore {
  return {
    async reserve(characters, client = "anon") {
      const time = now();
      const day = new Date(time).toISOString().slice(0, 10);
      if (state.day !== day) {
        state.day = day;
        state.characters = 0;
        state.clients.clear();
      }
      const recent = (state.clients.get(client) || []).filter((stamp) => time - stamp < 60_000);
      if (recent.length >= CLIENT_REQUESTS_PER_MINUTE) {
        state.clients.set(client, recent);
        return "rate_limited";
      }
      if (state.active >= MAX_CONCURRENT) return "busy";
      if (state.characters + characters > DAILY_CHARACTER_QUOTA) return "quota_exhausted";
      recent.push(time);
      state.clients.set(client, recent);
      if (state.clients.size > 5000) {
        state.clients.forEach((stamps: number[], key: string) => {
          if (!stamps.some((stamp) => time - stamp < 60_000)) state.clients.delete(key);
        });
      }
      state.characters += characters;
      state.active += 1;
      return "ok";
    },
    async release() {
      state.active = Math.max(0, state.active - 1);
    },
  };
}

/** Remote counter. The service must implement atomic reserve and release operations. */
export function remoteQuota(url: string, token: string, fetcher: typeof fetch = fetch): QuotaStore {
  const call = async (action: "reserve" | "release", characters = 0, client = "anon") => {
    const response = await fetcher(url, {
      method: "POST",
      headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
      body: JSON.stringify({ action, characters, client, limit: DAILY_CHARACTER_QUOTA, concurrency: MAX_CONCURRENT }),
      cache: "no-store",
      signal: AbortSignal.timeout(3000),
    });
    if (!response.ok) return "unavailable";
    const data = (await response.json()) as { result?: string };
    return data.result ?? "unavailable";
  };
  return {
    async reserve(characters, client) {
      try {
        const result = await call("reserve", characters, client);
        return result === "ok" || result === "quota_exhausted" || result === "busy" || result === "rate_limited"
          ? result
          : "unavailable";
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

export function configuredQuota(env: Record<string, string | undefined> = process.env): QuotaStore {
  if (env.AUGLOOP_QUOTA_URL && env.AUGLOOP_QUOTA_TOKEN) {
    return remoteQuota(env.AUGLOOP_QUOTA_URL, env.AUGLOOP_QUOTA_TOKEN);
  }
  return instanceQuota();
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
  client?: string;
}): Promise<PreviewOutcome> {
  if (!options.enabled) return { ok: false, code: "disabled", status: 503 };
  const validated = validatePreview(options.body);
  if (!validated.ok) return validated;
  if (options.signal?.aborted) return { ok: false, code: "cancelled", status: 499 };

  const reserved = await options.quota.reserve(validated.value.text.length, options.client);
  if (reserved !== "ok") {
    const status = reserved === "quota_exhausted" || reserved === "rate_limited" ? 429 : 503;
    return { ok: false, code: reserved === "unavailable" ? "quota_unavailable" : reserved, status };
  }

  const controller = new AbortController();
  const abort = () => controller.abort();
  options.signal?.addEventListener("abort", abort, { once: true });
  const timer = setTimeout(() => controller.abort(), options.timeoutMs ?? REQUEST_TIMEOUT_MS);
  try {
    // The caller can cancel while the quota reservation is pending.
    if (options.signal?.aborted) return { ok: false, code: "cancelled", status: 499 };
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
