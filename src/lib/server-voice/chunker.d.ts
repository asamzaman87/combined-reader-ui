export function splitChapterIntoChunks(
  text: string,
  maxChunkBytes?: number,
): Array<{ index: number; text: string; bytes: number; chars: number }>;
