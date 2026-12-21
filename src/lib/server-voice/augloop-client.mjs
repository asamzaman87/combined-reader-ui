/**
 * Reusable standalone Augloop TTS WebSocket client for Node.js (>= 22).
 * Ported from public/injected.js with proper reconnection, error classification,
 * and network byte accounting.
 */

import crypto from "node:crypto";
import { performance } from "node:perf_hooks";

export const AUGLOOP_WS_URL = "wss://augloop.svc.cloud.microsoft/";
export const DEFAULT_VOICE = "en-US-AvaMultilingualNeural";
export const DEFAULT_LOCALE = "en-US";
const SYNTH_TIMEOUT_MS = 90_000;

export class ServiceRestrictionError extends Error {
  constructor(message, { status = null, code = null } = {}) {
    super(message);
    this.name = "ServiceRestrictionError";
    this.status = status;
    this.code = code;
  }
}

export class TransientTtsError extends Error {
  constructor(message, { status = null, retryable = true } = {}) {
    super(message);
    this.name = "TransientTtsError";
    this.status = status;
    this.retryable = retryable;
  }
}

export function escapeSsml(text) {
  return String(text).replace(/["&'<>]/g, (ch) => {
    switch (ch) {
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case "&":
        return "&amp;";
      case "'":
        return "&apos;";
      case '"':
        return "&quot;";
      default:
        return ch;
    }
  });
}

export function buildSsml(
  voiceId,
  text,
  localeCode = DEFAULT_LOCALE,
  { rate = "1", pitch = "default", breakMs = 0, style = "" } = {}
) {
  return buildSsmlWithOffsetMap(voiceId, text, localeCode, {
    rate,
    pitch,
    breakMs,
  }).ssml;
}

/** Build SSML plus ssmlIdx→plainIdx map for word-boundary remapping. */
export function buildSsmlWithOffsetMap(
  voiceId,
  plainText,
  localeCode = DEFAULT_LOCALE,
  { rate = "1", pitch = "default", breakMs = 0, style = "" } = {}
) {
  const locale = localeCode || DEFAULT_LOCALE;
  const langWrap =
    locale && locale !== "autodetect" ? `<lang xml:lang="${locale}">` : "";
  const langClose = langWrap ? "</lang>" : "";
  const breakTag =
    breakMs > 0 ? `<break time="${Math.min(5000, Math.max(0, breakMs))}ms"/>` : "";
  const styleOpen = style ? `<mstts:express-as style="${escapeSsml(String(style))}">` : "";
  const styleClose = style ? "</mstts:express-as>" : "";
  const prefix =
    '<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xmlns:mstts="https://www.w3.org/2001/mstts" xml:lang="en-US">' +
    `<voice name="${voiceId}">` +
    langWrap +
    styleOpen +
    `<prosody rate="${escapeSsml(String(rate))}" pitch="${escapeSsml(String(pitch))}">`;
  const suffix = `${breakTag}</prosody>${styleClose}${langClose}</voice></speak>`;
  const ssmlToPlain = new Array(prefix.length).fill(-1);
  const parts = [prefix];
  for (let i = 0; i < plainText.length; i++) {
    const esc = escapeSsml(plainText[i]);
    parts.push(esc);
    for (let k = 0; k < esc.length; k++) ssmlToPlain.push(i);
  }
  for (let k = 0; k < suffix.length; k++) ssmlToPlain.push(-1);
  parts.push(suffix);
  return { ssml: parts.join(""), ssmlToPlain };
}

export function decodeXmlEntities(s) {
  return String(s)
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&");
}

export function mapChunkWordBoundaries(chunkText, ssmlToPlain, rawBoundaries) {
  const mapped = [];
  let plainCursor = 0;
  const wordEvents = (rawBoundaries || [])
    .filter((wb) => !wb.boundaryType || wb.boundaryType === "WordBoundary")
    .sort(
      (a, b) =>
        (a.audioOffsetSeconds ?? a.audioOffset ?? 0) -
        (b.audioOffsetSeconds ?? b.audioOffset ?? 0)
    );

  for (const wb of wordEvents) {
    const decoded = decodeXmlEntities(wb.text || "").trim();
    if (!decoded) continue;
    let plainStart = -1;
    let plainEnd = -1;

    if (
      typeof wb.textOffset === "number" &&
      wb.textOffset >= 0 &&
      wb.textOffset < ssmlToPlain.length &&
      ssmlToPlain[wb.textOffset] >= 0
    ) {
      const s = ssmlToPlain[wb.textOffset];
      const endSsmlIdx = Math.min(
        wb.textOffset + Math.max(wb.wordLength || 1, 1) - 1,
        ssmlToPlain.length - 1
      );
      const eLast = ssmlToPlain[endSsmlIdx];
      if (eLast >= s) {
        plainStart = s;
        plainEnd = eLast + 1;
      }
    }

    if (plainStart < 0 || plainStart < plainCursor - 2) {
      let idx = chunkText.indexOf(decoded, plainCursor);
      if (idx < 0) {
        const win = chunkText.slice(plainCursor, plainCursor + 120);
        const rel = win.toLowerCase().indexOf(decoded.toLowerCase());
        if (rel >= 0) idx = plainCursor + rel;
      }
      if (idx >= 0) {
        plainStart = idx;
        plainEnd = idx + decoded.length;
      }
    }

    if (plainStart >= 0 && plainEnd > plainStart) {
      plainCursor = Math.max(plainCursor, plainEnd);
      const audioOff = wb.audioOffsetSeconds ?? (wb.audioOffset != null ? wb.audioOffset / 10_000_000 : 0);
      const dur = wb.durationSeconds ?? (wb.duration != null ? wb.duration / 10_000_000 : 0);
      mapped.push({
        audioOffsetSeconds: audioOff,
        durationSeconds: dur,
        plainStart,
        plainEnd,
        word: decoded,
      });
    }
  }
  return mapped;
}

export class AugloopClient {
  constructor({ id = 0, accessToken = null } = {}) {
    this.id = id;
    this.accessToken = accessToken;
    this.ws = null;
    this.nextMsg = 1;
    this.pending = new Map();
    this.keepAliveTimer = null;
    this.connectPromise = null;
    this.closed = false;
    this.session = {
      ready: false,
      provisioned: false,
      sessionKey: null,
      sessionUrlBase: null,
      origin: null,
      anonymousToken: null,
    };
    this.stats = {
      connects: 0,
      reconnects: 0,
      wsCloseEvents: [],
      txBytes: 0,
      rxBytes: 0,
      httpRxBytes: 0,
    };
  }

  msgId() {
    return `s${this.id}_m${this.nextMsg++}`;
  }

  isOpen() {
    return (
      this.ws &&
      this.ws.readyState === WebSocket.OPEN &&
      this.session.ready &&
      !!this.session.sessionKey
    );
  }

  sendJson(obj) {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      throw new TransientTtsError("Augloop WebSocket is not open");
    }
    const str = JSON.stringify(obj);
    this.stats.txBytes += Buffer.byteLength(str, "utf8");
    this.ws.send(str);
  }

  handleIncoming(raw) {
    if (typeof raw !== "string") return;
    this.stats.rxBytes += Buffer.byteLength(raw, "utf8");
    const trimmed = raw.trim();
    if (!trimmed || (trimmed[0] !== "{" && trimmed[0] !== "[")) return;
    let obj;
    try {
      obj = JSON.parse(trimmed);
    } catch {
      return;
    }

    const t = obj?.H_?.T_ || "";

    if (t === "AugLoop_Session_Protocol_SessionInitResponse") {
      this.session.sessionKey = obj.sessionKey || this.session.sessionKey;
      this.session.sessionUrlBase =
        obj.sessionUrlBase || this.session.sessionUrlBase;
      this.session.origin = obj.origin || this.session.origin;
      this.session.anonymousToken =
        obj.anonymousToken || this.session.anonymousToken;
      this.session.ready = !!this.session.sessionKey;
      return;
    }

    if (t === "AugLoop_Session_Protocol_TokenProvisionResponse") {
      this.session.provisioned = true;
      this.session.ready = !!this.session.sessionKey;
      return;
    }

    if (
      t === "AugLoop_Session_Protocol_SeedingStatusChangeMessage" &&
      obj.messageId
    ) {
      try {
        this.sendJson({
          H_: { T_: "AugLoop_Session_Protocol_Response", B_: [] },
          messageId: obj.messageId,
        });
      } catch {}
      return;
    }

    if (
      obj.messageId &&
      this.pending.has(obj.messageId) &&
      t === "AugLoop_Session_Protocol_Internal_GetAnnotationsResponseMessage"
    ) {
      const waiter = this.pending.get(obj.messageId);
      this.pending.delete(obj.messageId);
      waiter.resolve(obj);
      return;
    }
  }

  waitFor(pred, ms) {
    return new Promise((resolve) => {
      if (pred()) return resolve(true);
      const start = Date.now();
      const iv = setInterval(() => {
        if (pred()) {
          clearInterval(iv);
          resolve(true);
        } else if (Date.now() - start > ms) {
          clearInterval(iv);
          resolve(false);
        }
      }, 20);
    });
  }

  async ensureConnected() {
    if (this.closed) throw new Error("AugloopClient is closed");
    if (this.isOpen()) return;
    if (this.connectPromise) return this.connectPromise;

    this.connectPromise = this._connectInternal().finally(() => {
      this.connectPromise = null;
    });
    return this.connectPromise;
  }

  async _connectInternal() {
    if (this.stats.connects > 0) this.stats.reconnects++;
    this.stats.connects++;

    this._resetSessionState();

    const ws = new WebSocket(AUGLOOP_WS_URL);
    this.ws = ws;

    await new Promise((resolve, reject) => {
      const timer = setTimeout(
        () =>
          reject(new TransientTtsError("Augloop WebSocket connect timed out")),
        15_000
      );
      ws.addEventListener("open", () => {
        clearTimeout(timer);
        resolve();
      });
      ws.addEventListener("error", (ev) => {
        clearTimeout(timer);
        const msg = ev?.message || ev?.error?.message || "WebSocket error";
        if (/401|403|forbidden|unauthorized/i.test(msg)) {
          reject(new ServiceRestrictionError(`WS connect rejected: ${msg}`));
        } else {
          reject(new TransientTtsError(`WS connect error: ${msg}`));
        }
      });
    });

    ws.addEventListener("message", (ev) => this.handleIncoming(ev.data));
    ws.addEventListener("close", (ev) => {
      if (this.keepAliveTimer) {
        clearInterval(this.keepAliveTimer);
        this.keepAliveTimer = null;
      }
      if (!this.closed) {
        this.stats.wsCloseEvents.push({
          at: new Date().toISOString(),
          code: ev.code,
          reason: ev.reason || "",
        });
      }
      this._resetSessionState();
      for (const [, waiter] of this.pending) {
        waiter.reject(
          new TransientTtsError(
            `WebSocket closed mid-request (code=${ev.code}, reason=${ev.reason || "none"})`
          )
        );
      }
      this.pending.clear();
    });

    // 1. SessionInitMessage
    this.sendJson({
      protocolVersion: 2,
      clientMetadata: {
        appName: "Clipchamp",
        appPlatform: "Web",
        appVersion: "consumer-web",
        flights:
          "Microsoft.Office.Augloop.Voice.Transcription:true;_acceptsClaimsChallengeMessages;_acceptsSeedingStatusChangeMessages",
        sessionId: crypto.randomUUID(),
        runtimeVersion: "2.37.2457",
        docSessionId: crypto.randomUUID(),
        userSystemTimezone:
          Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
      },
      extensionConfigs: [],
      returnWorkflowInputTypes: true,
      enableRemoteExecutionNotification: false,
      createBlobStorageContainer: true,
      H_: {
        T_: "AugLoop_Session_Protocol_SessionInitMessage",
        B_: ["AugLoop_Session_Protocol_Message"],
      },
      cv: "clipchamp-reader." + crypto.randomUUID(),
      messageId: this.msgId(),
    });

    const gotInit = await this.waitFor(() => !!this.session.sessionKey, 12_000);
    if (!gotInit) {
      try {
        ws.close();
      } catch {}
      throw new TransientTtsError("Timed out waiting for SessionInitResponse");
    }

    if (!this.session.sessionUrlBase) {
      const u = new URL(AUGLOOP_WS_URL);
      u.protocol = "https:";
      this.session.sessionUrlBase = u.origin;
    }

    // 2. SyncMessage
    this.sendJson({
      cv: "clipchamp-reader." + crypto.randomUUID(),
      seq: 0,
      ops: [
        {
          parentPath: ["session"],
          items: [
            {
              id: "doc",
              body: {
                isReadonly: false,
                H_: {
                  T_: "AugLoop_Core_Document",
                  B_: ["AugLoop_Core_TileGroup"],
                },
              },
            },
          ],
          H_: {
            T_: "AugLoop_Core_AddOperation",
            B_: [
              "AugLoop_Core_OperationWithSiblingContext",
              "AugLoop_Core_Operation",
            ],
          },
        },
      ],
      groupId: "Seed",
      groupSize: 1,
      groupComplete: true,
      H_: {
        T_: "AugLoop_Session_Protocol_SyncMessage",
        B_: ["AugLoop_Session_Protocol_Message"],
      },
      messageId: this.msgId(),
    });

    // 3. Optional TokenProvisionMessage
    if (this.accessToken) {
      this.sendJson({
        authToken: this.accessToken,
        version: 1,
        H_: {
          T_: "AugLoop_Session_Protocol_TokenProvisionMessage",
          B_: ["AugLoop_Session_Protocol_Message"],
        },
        cv: "clipchamp-reader." + crypto.randomUUID(),
        messageId: this.msgId(),
      });
      await this.waitFor(() => this.session.provisioned, 8_000);
    }

    // 4. Keepalive
    this.keepAliveTimer = setInterval(() => {
      if (ws.readyState === WebSocket.OPEN) {
        try {
          ws.send("~");
          this.stats.txBytes += 1;
        } catch {}
      }
    }, 25_000);
  }

  _resetSessionState() {
    this.session.ready = false;
    this.session.provisioned = false;
    this.session.sessionKey = null;
    this.session.sessionUrlBase = null;
    this.session.origin = null;
    this.session.anonymousToken = null;
  }

  requestAnnotation(annotationType, body, timeoutMs = SYNTH_TIMEOUT_MS) {
    const id = this.msgId();
    const signalId = crypto.randomUUID();
    const payload = {
      annotationTypes: [annotationType],
      transientItems: [{ parentPath: [], body, id: signalId }],
      maxDelayMs: timeoutMs,
      sourceInfo: { featureId: "Unknown", entryPoint: "Unknown" },
      caller: "Client",
      correlationInfo: { cvString: "clipchamp-reader." + id },
      cv: "clipchamp-reader." + id,
      H_: {
        T_: "AugLoop_Session_Protocol_Internal_GetAnnotationsRequestMessage",
        B_: [
          "AugLoop_Session_Protocol_StreamingRequest",
          "AugLoop_Session_Protocol_Message",
        ],
      },
      messageId: id,
    };

    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(
          new TransientTtsError(
            `requestAnnotation(${annotationType}) timed out after ${timeoutMs}ms`
          )
        );
      }, timeoutMs);

      this.pending.set(id, {
        resolve: (val) => {
          clearTimeout(timer);
          resolve(val);
        },
        reject: (err) => {
          clearTimeout(timer);
          reject(err);
        },
      });

      try {
        this.sendJson(payload);
      } catch (err) {
        this.pending.delete(id);
        clearTimeout(timer);
        reject(err);
      }
    });
  }

  async fetchBlobBytes(blobBody, sessionSnapshot) {
    if (blobBody?.data) {
      const bytes =
        typeof blobBody.data === "string"
          ? Buffer.from(blobBody.data, "base64")
          : Buffer.from(blobBody.data);
      return bytes;
    }

    const pointer = blobBody?.dataPointer?.value;
    if (!pointer) {
      throw new TransientTtsError("Annotation blob missing data and dataPointer");
    }

    const url = `${sessionSnapshot.sessionUrlBase.replace(/\/$/, "")}/${sessionSnapshot.sessionKey}/blob/${pointer}`;
    const headers = {
      "x-correlationid": "clipchamp-reader." + this.msgId(),
    };
    if (sessionSnapshot.origin) headers["x-origin"] = sessionSnapshot.origin;
    const bearer = sessionSnapshot.anonymousToken || this.accessToken;
    if (bearer) headers.Authorization = `Bearer ${bearer}`;

    const res = await fetch(url, {
      headers,
      credentials: "omit",
      signal: AbortSignal.timeout(45_000),
    });

    if (!res.ok) {
      const bodyText = await res.text().catch(() => "");
      if (res.status === 401 || res.status === 403) {
        throw new ServiceRestrictionError(
          `Blob fetch access denied (${res.status}): ${bodyText.slice(0, 200)}`,
          { status: res.status }
        );
      }
      throw new TransientTtsError(
        `Blob fetch failed (${res.status} ${res.statusText}): ${bodyText.slice(0, 200)}`,
        { status: res.status }
      );
    }

    const buf = Buffer.from(await res.arrayBuffer());
    this.stats.httpRxBytes += buf.length;
    return buf;
  }

  async getVoices({ includeHDVoices = false } = {}) {
    await this.ensureConnected();
    const resp = await this.requestAnnotation(
      "AugLoop_AcsTextToSpeech_ACSTextToSpeechGetVoicesAnnotation",
      {
        includeHDVoices: !!includeHDVoices,
        H_: {
          T_: "AugLoop_AcsTextToSpeech_ACSTextToSpeechGetVoicesSignal",
          B_: [],
        },
      },
      30_000
    );
    const ann = resp?.content?.[0]?.body;
    return Array.isArray(ann?.voices) ? ann.voices : [];
  }

  async synthesize({
    text,
    voice = DEFAULT_VOICE,
    locale = DEFAULT_LOCALE,
    fetchWordBoundaries = true,
    rate = "1",
    pitch = "default",
    breakMs = 0,
    style = "",
  }) {
    await this.ensureConnected();

    // Snapshot session fields in case the socket reconnects while fetching blob
    const sessionSnapshot = {
      sessionKey: this.session.sessionKey,
      sessionUrlBase: this.session.sessionUrlBase,
      origin: this.session.origin,
      anonymousToken: this.session.anonymousToken,
    };

    const { ssml, ssmlToPlain } = buildSsmlWithOffsetMap(voice, text, locale, {
      rate,
      pitch,
      breakMs,
      style,
    });
    const t0 = performance.now();
    const resp = await this.requestAnnotation(
      "AugLoop_AcsTextToSpeech_ACSTextToSpeechSynthesizeAnnotation",
      {
        ssml,
        fetchWordBoundaries: !!fetchWordBoundaries,
        fetchVisemes: false,
        preferDataInBlob: false,
        H_: {
          T_: "AugLoop_AcsTextToSpeech_ACSTextToSpeechSynthesizeSSMLSignal",
          B_: [],
        },
      },
      SYNTH_TIMEOUT_MS
    );
    const synthRpcMs = performance.now() - t0;

    const ann = resp?.content?.[0]?.body;
    if (!ann) {
      throw new TransientTtsError("Empty synthesize annotation response");
    }
    if (ann.errors?.length) {
      const errStr = JSON.stringify(ann.errors[0]);
      if (/401|403|unauthorized|forbidden|quota|blocked|disabled/i.test(errStr)) {
        throw new ServiceRestrictionError(`Annotation restriction: ${errStr}`);
      }
      if (/429|throttl|too many requests/i.test(errStr)) {
        throw new TransientTtsError(`Annotation throttled: ${errStr}`, {
          status: 429,
        });
      }
      throw new TransientTtsError(`Annotation error: ${errStr}`);
    }
    if (!ann.blob) {
      throw new TransientTtsError("Synthesize annotation missing blob");
    }

    const t1 = performance.now();
    const bytes = await this.fetchBlobBytes(ann.blob, sessionSnapshot);
    const blobFetchMs = performance.now() - t1;

    return {
      bytes,
      synthRpcMs,
      blobFetchMs,
      wordBoundaries: ann.wordBoundaries || [],
      ssmlToPlain,
      durationInSeconds: ann.durationInSeconds,
    };
  }

  close() {
    this.closed = true;
    if (this.keepAliveTimer) {
      clearInterval(this.keepAliveTimer);
      this.keepAliveTimer = null;
    }
    if (this.ws && this.ws.readyState <= WebSocket.OPEN) {
      try {
        this.ws.close();
      } catch {}
    }
  }
}
