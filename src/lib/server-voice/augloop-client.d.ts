export const AUGLOOP_WS_URL: string;
export class ServiceRestrictionError extends Error {}
export class AugloopClient {
  constructor(opts?: { id?: number; accessToken?: string | null });
  ensureConnected(): Promise<void>;
  synthesize(opts: {
    text: string;
    voice?: string;
    locale?: string;
    rate?: string;
    pitch?: string;
    breakMs?: number;
    style?: string;
    fetchWordBoundaries?: boolean;
  }): Promise<{ bytes: Buffer | Uint8Array; durationInSeconds?: number }>;
  close(): void;
}
