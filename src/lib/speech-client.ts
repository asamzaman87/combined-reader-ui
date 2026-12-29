"use client";

/**
 * Browser client for the shared speech service.
 * Copy into a site and set SPEECH_SITE.
 */

const SPEECH_BASE = "https://speech-service.ttsgrove.workers.dev";
export const SPEECH_SITE = "ai-readers";

const API = `${SPEECH_BASE}/v1/${SPEECH_SITE}`;
const STORE = `speech-pass:${SPEECH_SITE}`;

type SpeechConfig = { enabled: boolean; siteKey: string; maxChars: number; maxParts: number };
type Pass = { pass: string; expiresAt: number };

let configPromise: Promise<SpeechConfig> | null = null;
let scriptPromise: Promise<void> | null = null;
let pendingPass: Promise<Pass> | null = null;
let memoryPass: Pass | null = null;

class ClientError extends Error {
  constructor(public code: string, public status: number) {
    super(code);
  }
}

function failure(code: string, status: number) {
  return new Response(JSON.stringify({ error: code }), { status, headers: { "content-type": "application/json" } });
}

export function speechConfig() {
  configPromise ??= fetch(`${API}/config`, { cache: "no-store" })
    .then(async (res) => {
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new ClientError(data.error || "provider_failed", res.status);
      return data as SpeechConfig;
    })
    .catch((error) => {
      configPromise = null;
      throw error;
    });
  return configPromise;
}

function savedPass(): Pass | null {
  if (!memoryPass) {
    try {
      memoryPass = JSON.parse(sessionStorage.getItem(STORE) || "null");
    } catch {
      memoryPass = null;
    }
  }
  return memoryPass && memoryPass.expiresAt - 30_000 > Date.now() ? memoryPass : null;
}

function storePass(pass: Pass | null) {
  memoryPass = pass;
  try {
    if (pass) sessionStorage.setItem(STORE, JSON.stringify(pass));
    else sessionStorage.removeItem(STORE);
  } catch {
    /* memory only */
  }
}

function loadTurnstile() {
  if ((window as any).turnstile) return Promise.resolve();
  scriptPromise ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      scriptPromise = null;
      script.remove();
      reject(new ClientError("verification_failed", 403));
    };
    document.head.appendChild(script);
  });
  return scriptPromise;
}

function challenge(siteKey: string) {
  return new Promise<string>((resolve, reject) => {
    const turnstile = (window as any).turnstile;
    const overlay = document.createElement("div");
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "Confirm you are human");
    overlay.style.cssText = "position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.45);padding:16px;";
    const card = document.createElement("div");
    card.style.cssText = "background:#fff;color:#111;border-radius:12px;padding:20px;max-width:360px;width:100%;box-shadow:0 10px 40px rgba(0,0,0,.25);font:14px/1.4 system-ui,sans-serif;text-align:center;";
    const title = document.createElement("p");
    title.textContent = "Please confirm you're human to generate audio.";
    title.style.cssText = "margin:0 0 14px;font-weight:600;";
    const slot = document.createElement("div");
    slot.style.cssText = "display:flex;justify-content:center;min-height:65px;";
    const cancel = document.createElement("button");
    cancel.type = "button";
    cancel.textContent = "Cancel";
    cancel.style.cssText = "margin-top:14px;padding:6px 14px;border:1px solid #ccc;border-radius:8px;background:#f5f5f5;color:#111;cursor:pointer;font:inherit;";
    card.append(title, slot, cancel);
    overlay.appendChild(card);
    document.body.appendChild(overlay);

    let id: string | undefined;
    let done = false;
    const finish = (token?: string) => {
      if (done) return;
      done = true;
      document.removeEventListener("keydown", onKey, true);
      if (id !== undefined) turnstile.remove(id);
      overlay.remove();
      if (token) resolve(token);
      else reject(new ClientError("verification_failed", 403));
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        finish();
      }
    };
    document.addEventListener("keydown", onKey, true);
    cancel.onclick = () => finish();
    overlay.onclick = (event) => event.target === overlay && finish();
    try {
      id = turnstile.render(slot, {
        sitekey: siteKey,
        theme: "light",
        callback: (token: string) => finish(token),
        "error-callback": () => finish(),
        "timeout-callback": () => finish(),
      });
    } catch {
      finish();
    }
  });
}

/** Returns a short-lived pass, asking the visitor to verify when needed. */
export async function speechPass(): Promise<string> {
  const existing = savedPass();
  if (existing) return existing.pass;
  pendingPass ??= (async () => {
    const config = await speechConfig();
    if (!config.enabled) {
      configPromise = null;
      throw new ClientError("disabled", 503);
    }
    await loadTurnstile();
    const token = await challenge(config.siteKey);
    const res = await fetch(`${API}/verify`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token }),
      cache: "no-store",
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.pass) throw new ClientError(data.error || "verification_failed", res.status || 403);
    storePass(data);
    return data as Pass;
  })().finally(() => {
    pendingPass = null;
  });
  return (await pendingPass).pass;
}

export function clearSpeechPass() {
  storePass(null);
}

function abortable<T>(promise: Promise<T>, signal?: AbortSignal | null) {
  if (!signal) return promise;
  return new Promise<T>((resolve, reject) => {
    const onAbort = () => reject(new DOMException("Aborted", "AbortError"));
    if (signal.aborted) return onAbort();
    signal.addEventListener("abort", onAbort, { once: true });
    promise.then(resolve, reject).finally(() => signal.removeEventListener("abort", onAbort));
  });
}

async function post(action: string, body: unknown, signal?: AbortSignal | null): Promise<Response> {
  try {
    for (let attempt = 0; ; attempt++) {
      const pass = await abortable(speechPass(), signal);
      if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
      const res = await fetch(`${API}/${action}`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-speech-pass": pass },
        body: JSON.stringify(body),
        signal,
        cache: "no-store",
      });
      if (res.status === 401 && attempt === 0) {
        clearSpeechPass();
        continue;
      }
      return res;
    }
  } catch (error) {
    if (error instanceof ClientError) return failure(error.code, error.status);
    throw error;
  }
}

/** Generates one clip. Returns an audio/mpeg Response or a JSON error. */
export function requestSpeech(body: Record<string, unknown>, signal?: AbortSignal | null) {
  return post("speech", body, signal);
}

/**
 * Generates several clips with one request. Resolves to one audio/mpeg Response per part,
 * or a copy of the same error Response for every part on failure.
 */
export async function requestSpeechBatch(parts: Record<string, unknown>[], signal?: AbortSignal | null): Promise<Response[]> {
  if (parts.length === 1) return [await requestSpeech(parts[0], signal)];
  const res = await post("batch", { parts }, signal);
  if (!res.ok) {
    const text = await res.text();
    const headers: Record<string, string> = { "content-type": "application/json" };
    return parts.map(() => new Response(text, { status: res.status, headers }));
  }
  const buf = await res.arrayBuffer();
  const size = new DataView(buf).getUint32(0);
  const lengths: number[] = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, size)));
  let offset = 4 + size;
  return lengths.map((length) => {
    const clip = buf.slice(offset, offset + length);
    offset += length;
    return new Response(clip, { headers: { "content-type": "audio/mpeg" } });
  });
}

export type LiveVoice = {
  id: string;
  name: string;
  locale: string;
  localeName: string;
  gender: string;
  voiceType: string;
  status: string;
  styles: string[];
  traits: string[];
};
export type VoiceUpdate = { at: number; added: LiveVoice[]; removed: string[] };

const VOICES_STORE = `speech-voices:${SPEECH_SITE}`;
let voicesPromise: Promise<VoiceUpdate | null> | null = null;

/** Voices added or retired since this site's catalog was built. Checked about once an hour. */
export function speechVoiceUpdate() {
  voicesPromise ??= (async () => {
    try {
      const saved = JSON.parse(localStorage.getItem(VOICES_STORE) || "null");
      if (saved && Date.now() - saved.checked < 3_600_000) return saved.update as VoiceUpdate;
    } catch {
      /* fetch below */
    }
    try {
      const res = await fetch(`${API}/voices`);
      if (!res.ok) return null;
      const update = (await res.json()) as VoiceUpdate;
      if (!Array.isArray(update.added) || !Array.isArray(update.removed)) return null;
      if (update.at) {
        try {
          localStorage.setItem(VOICES_STORE, JSON.stringify({ checked: Date.now(), update }));
        } catch {
          /* not saved */
        }
      }
      return update;
    } catch {
      return null;
    }
  })();
  return voicesPromise;
}
