import { AugloopClient, AUGLOOP_WS_URL } from "./augloop-client.mjs";
import { splitChapterIntoChunks } from "./chunker.mjs";
import { combineAndValidateChapter, inspectMp3Buffer } from "./audio-validator.mjs";
import { AUGLOOP_DESTINATION, CHUNK_BYTES, MAX_AUDIO_BYTES, type ValidPreview } from "./adapter";

export async function synthesizeWithAugloop(input: ValidPreview, signal: AbortSignal): Promise<Uint8Array> {
  if (AUGLOOP_WS_URL !== AUGLOOP_DESTINATION) throw new Error("provider_destination_mismatch");
  if (signal.aborted) throw new Error("cancelled");

  const client = new AugloopClient({ id: 1 });
  const close = () => {
    try {
      client.close();
    } catch {
      // The connection may already be closed.
    }
  };
  signal.addEventListener("abort", close, { once: true });

  try {
    await client.ensureConnected();
    const chunks = splitChapterIntoChunks(input.text, CHUNK_BYTES);
    const buffers: Buffer[] = [];
    let total = 0;
    for (const chunk of chunks) {
      if (signal.aborted) throw new Error("cancelled");
      const result = await client.synthesize({
        text: chunk.text,
        voice: input.voice,
        locale: input.locale,
        rate: input.rate,
        pitch: input.pitch || "default",
        style: input.style,
        breakMs: 0,
        fetchWordBoundaries: false,
      });
      const bytes = Buffer.from(result.bytes);
      if (!inspectMp3Buffer(bytes).valid) throw new Error("invalid_audio");
      total += bytes.length;
      if (total > MAX_AUDIO_BYTES) throw new Error("invalid_audio");
      buffers.push(bytes);
    }
    if (!buffers.length) throw new Error("invalid_audio");
    const combined = combineAndValidateChapter(buffers, chunks.length);
    if (!combined.ok || !combined.buffer || !inspectMp3Buffer(combined.buffer).valid) {
      throw new Error("invalid_audio");
    }
    return new Uint8Array(combined.buffer);
  } finally {
    signal.removeEventListener("abort", close);
    close();
  }
}
