/**
 * Deterministic chapter text chunker for TTSGrove.
 * Grapheme-safe UTF-8 byte budgeting (fixes emoji/surrogate splits).
 */

import crypto from "node:crypto";

const encoder = new TextEncoder();

export function byteLength(str) {
  return encoder.encode(str).length;
}

function sanitizeText(text) {
  return String(text)
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function graphemeSegments(str) {
  try {
    const seg = new Intl.Segmenter(undefined, { granularity: "grapheme" });
    return [...seg.segment(str)].map((s) => s.segment);
  } catch {
    // Fallback: code points (still avoids lone surrogates)
    return [...str];
  }
}

/**
 * Split an overlong sentence into well-formed chunks under maxBytes.
 * Never splits inside a grapheme cluster.
 */
function splitSentenceByBytes(sentence, maxBytes) {
  const graphemes = graphemeSegments(sentence);
  const parts = [];
  let current = "";

  const flush = () => {
    const trimmed = current.trim();
    if (!trimmed) {
      current = "";
      return;
    }
    if (typeof trimmed.isWellFormed === "function" && !trimmed.isWellFormed()) {
      throw new Error("chunker produced ill-formed UTF-16 string");
    }
    parts.push(trimmed);
    current = "";
  };

  for (const g of graphemes) {
    const gBytes = byteLength(g);
    if (gBytes > maxBytes) {
      // Pathological single grapheme larger than budget — emit alone.
      flush();
      parts.push(g);
      continue;
    }
    const candidate = current + g;
    if (byteLength(candidate) > maxBytes) {
      // Prefer breaking at last space inside current.
      const spaceIdx = current.lastIndexOf(" ");
      if (spaceIdx > 0) {
        const head = current.slice(0, spaceIdx);
        const tail = current.slice(spaceIdx + 1);
        current = head;
        flush();
        current = tail + g;
        if (byteLength(current) > maxBytes) {
          flush();
          current = g;
        }
      } else {
        flush();
        current = g;
      }
    } else {
      current = candidate;
    }
  }
  flush();
  return parts;
}

const BREAK_AT_TERMINAL_PUNCT = /\p{Terminal_Punctuation}/u;

function splitParagraphIntoSentences(p) {
  const out = [];
  let start = 0;
  for (let i = 0; i < p.length; i++) {
    const ch = p[i];
    if (BREAK_AT_TERMINAL_PUNCT.test(ch) || ch === "•") {
      let end = i + 1;
      while (end < p.length && /["'”’\])]/.test(p[end])) end++;
      const s = p.slice(start, end).trim();
      if (s) out.push(s);
      start = end;
      i = end - 1;
    }
  }
  const rest = p.slice(start).trim();
  if (rest) out.push(rest);
  return out;
}

/**
 * Splits a chapter into deterministic chunks, each <= maxChunkBytes UTF-8 bytes.
 * Packs sentences with a single space (callers that need exact source spans
 * should use project segment maps — see INF-04).
 */
export function splitChapterIntoChunks(text, maxChunkBytes = 4000) {
  const cleaned = sanitizeText(text);
  if (!cleaned) return [];

  const paragraphs = cleaned.split(/\n+/);
  const rawSentences = paragraphs.flatMap((p) => splitParagraphIntoSentences(p));

  const sentences = [];
  for (const raw of rawSentences) {
    const s = raw.trim();
    if (!s) continue;
    if (byteLength(s) > maxChunkBytes) {
      sentences.push(...splitSentenceByBytes(s, maxChunkBytes));
    } else {
      sentences.push(s);
    }
  }

  const chunks = [];
  let current = "";

  const pushCurrent = () => {
    const trimmed = current.trim();
    if (trimmed) {
      if (typeof trimmed.isWellFormed === "function" && !trimmed.isWellFormed()) {
        throw new Error("chunker pack produced ill-formed UTF-16 string");
      }
      chunks.push({
        index: chunks.length,
        text: trimmed,
        bytes: byteLength(trimmed),
        chars: trimmed.length,
      });
      current = "";
    }
  };

  for (const sentence of sentences) {
    const candidate = current ? `${current} ${sentence}` : sentence;
    if (byteLength(candidate) > maxChunkBytes) {
      pushCurrent();
      if (byteLength(sentence) > maxChunkBytes) {
        for (const part of splitSentenceByBytes(sentence, maxChunkBytes)) {
          current = part;
          pushCurrent();
        }
      } else {
        current = sentence;
      }
    } else {
      current = candidate;
    }
  }
  pushCurrent();

  return chunks;
}

export function hashChunk(voice, locale, text) {
  return crypto
    .createHash("sha256")
    .update(`${voice}|${locale}|${text}`)
    .digest("hex")
    .slice(0, 16);
}
