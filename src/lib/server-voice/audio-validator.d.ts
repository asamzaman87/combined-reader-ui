export function inspectMp3Buffer(buf: Buffer): {
  valid: boolean;
  frames: number;
  seconds: number;
  sampleRate: number;
  bitrate: number;
  byteLength: number;
  skippedBytes: number;
};
export function stripId3Tags(buf: Buffer): Buffer;
export function combineAndValidateChapter(
  chunkBuffers: Buffer[],
  expectedChunkCount: number,
): { ok: boolean; reason?: string; buffer?: Buffer };
