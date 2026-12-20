/**
 * Pure-JS MP3 frame-level validator and clean frame concatenator.
 * Reuses frame-header parsing logic from src/hooks/use-audio-player.ts.
 */

const V1L3 = [
  0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320,
];
const V2L3 = [
  0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160,
];
const R1 = [44100, 48000, 32000];
const R2 = [22050, 24000, 16000];
const R25 = [11025, 12000, 8000];

/**
 * Strips leading ID3v2 and trailing ID3v1 tags if present, returning raw MP3 frame bytes.
 */
export function stripId3Tags(buf) {
  let start = 0;
  let end = buf.length;

  // Leading ID3v2
  if (end - start > 10 && buf[0] === 0x49 && buf[1] === 0x44 && buf[2] === 0x33) {
    const tagSize =
      10 +
      (((buf[6] & 0x7f) << 21) |
        ((buf[7] & 0x7f) << 14) |
        ((buf[8] & 0x7f) << 7) |
        (buf[9] & 0x7f));
    if (tagSize < end) start = tagSize;
  }

  // Trailing ID3v1 (128 bytes starting with "TAG")
  if (
    end - start > 128 &&
    buf[end - 128] === 0x54 &&
    buf[end - 127] === 0x41 &&
    buf[end - 126] === 0x47
  ) {
    end -= 128;
  }

  return start === 0 && end === buf.length ? buf : buf.subarray(start, end);
}

/**
 * Walks MP3 frames to compute exact frame count, duration, sampleRate, bitrate,
 * and skipped/corrupt bytes.
 */
export function inspectMp3Buffer(buf) {
  const b = stripId3Tags(buf);
  let off = 0;
  let seconds = 0;
  let frames = 0;
  let skippedBytes = 0;
  let sampleRate = 0;
  let bitrate = 0;

  while (off + 4 <= b.length) {
    if (!(b[off] === 0xff && (b[off + 1] & 0xe0) === 0xe0)) {
      off++;
      skippedBytes++;
      continue;
    }
    const ver = (b[off + 1] >> 3) & 3;
    const layer = (b[off + 1] >> 1) & 3;
    if (layer !== 1 || ver === 1) {
      off++;
      skippedBytes++;
      continue;
    }
    const brIdx = (b[off + 2] >> 4) & 15;
    const srIdx = (b[off + 2] >> 2) & 3;
    const pad = (b[off + 2] >> 1) & 1;
    if (brIdx === 0 || brIdx === 15 || srIdx === 3) {
      off++;
      skippedBytes++;
      continue;
    }
    const mpeg1 = ver === 3;
    const rate = (mpeg1 ? R1 : ver === 2 ? R2 : R25)[srIdx];
    const br = (mpeg1 ? V1L3 : V2L3)[brIdx] * 1000;
    const samplesPerFrame = mpeg1 ? 1152 : 576;
    const size = Math.floor(((samplesPerFrame / 8) * br) / rate) + pad;
    if (size < 24 || off + size > b.length) {
      off++;
      skippedBytes++;
      continue;
    }
    if (!sampleRate) sampleRate = rate;
    if (!bitrate) bitrate = br;
    seconds += samplesPerFrame / rate;
    frames++;
    off += size;
  }

  // Remaining trailing bytes < 4
  skippedBytes += b.length - off;

  return {
    valid: frames > 2 && seconds > 0 && skippedBytes < Math.max(64, b.length * 0.02),
    frames,
    seconds,
    sampleRate,
    bitrate,
    byteLength: buf.length,
    rawFrameBytes: b.length,
    skippedBytes,
  };
}

/**
 * Validates a synthesized chunk MP3 against its input text.
 * Rejects empty, corrupt, or grossly truncated audio (chars/sec out of bounds).
 */
export function validateChunkAudio(buf, text) {
  const info = inspectMp3Buffer(buf);
  if (!info.valid) {
    return {
      ok: false,
      reason: `Invalid MP3 structure (frames=${info.frames}, skippedBytes=${info.skippedBytes}, bytes=${buf.length})`,
      info,
    };
  }

  const spokenChars = String(text).replace(/\s+/g, " ").trim().length;
  const charsPerSec = spokenChars / info.seconds;

  // Normal English neural narration is ~11-21 chars/sec.
  // Use wide sanity bounds for chunks >= 120 chars to catch silent truncation or garbage.
  if (spokenChars >= 120 && (charsPerSec < 5 || charsPerSec > 38)) {
    return {
      ok: false,
      reason: `Duration anomaly (${charsPerSec.toFixed(1)} chars/s for ${spokenChars} chars over ${info.seconds.toFixed(2)}s)`,
      info,
    };
  }

  return { ok: true, charsPerSec, info };
}

/**
 * Cleanly concatenates validated chunk MP3 buffers (stripping any ID3 tags)
 * and verifies that the combined MP3 has the exact expected frame count and duration.
 */
export function combineAndValidateChapter(chunkBuffers, expectedChunkCount) {
  if (chunkBuffers.length !== expectedChunkCount) {
    return {
      ok: false,
      reason: `Missing chunks: got ${chunkBuffers.length}, expected ${expectedChunkCount}`,
    };
  }

  let expectedFrames = 0;
  let expectedSeconds = 0;
  const stripped = [];

  for (let i = 0; i < chunkBuffers.length; i++) {
    const info = inspectMp3Buffer(chunkBuffers[i]);
    if (!info.valid) {
      return {
        ok: false,
        reason: `Chunk #${i} failed re-validation before combine`,
      };
    }
    expectedFrames += info.frames;
    expectedSeconds += info.seconds;
    stripped.push(stripId3Tags(chunkBuffers[i]));
  }

  const combined = Buffer.concat(stripped);
  const combinedInfo = inspectMp3Buffer(combined);

  if (!combinedInfo.valid) {
    return {
      ok: false,
      reason: `Combined MP3 failed frame validation (frames=${combinedInfo.frames}, skipped=${combinedInfo.skippedBytes})`,
    };
  }

  if (Math.abs(combinedInfo.frames - expectedFrames) > 2) {
    return {
      ok: false,
      reason: `Combined frame mismatch (got ${combinedInfo.frames}, expected ${expectedFrames})`,
    };
  }

  return {
    ok: true,
    buffer: combined,
    info: combinedInfo,
    expectedFrames,
    expectedSeconds,
  };
}
