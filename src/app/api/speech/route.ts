import { NextRequest, NextResponse } from "next/server";
import {
  remoteQuota,
  serverVoiceEnabled,
  synthesizePreview,
  unavailableQuota,
  type Synthesizer,
} from "@/lib/server-voice/adapter";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const headers = {
  "Cache-Control": "private, no-store",
  "X-Content-Type-Options": "nosniff",
};

/**
 * Live provider calls are intentionally not connected. Even if the activation
 * flags are set, this route has no provider implementation and returns disabled.
 * Fixture synthesis is exercised only by the adapter tests.
 */
const disconnectedProvider: Synthesizer = async () => {
  throw new Error("provider_not_connected");
};

export async function GET() {
  return NextResponse.json(
    { enabled: false, engine: "device", serverVoice: "disabled" },
    { headers },
  );
}

export async function POST(request: NextRequest) {
  const enabled = serverVoiceEnabled() && false;
  let body: unknown;
  try {
    const raw = await request.text();
    if (raw.length > 8000) {
      return NextResponse.json({ error: "text_too_long" }, { status: 413, headers });
    }
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400, headers });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "invalid_json" }, { status: 400, headers });
  }

  const quotaUrl = process.env.AUGLOOP_QUOTA_URL;
  const quotaToken = process.env.AUGLOOP_QUOTA_TOKEN;
  const result = await synthesizePreview({
    body,
    enabled,
    quota: quotaUrl && quotaToken ? remoteQuota(quotaUrl, quotaToken) : unavailableQuota(),
    synthesize: disconnectedProvider,
    signal: request.signal,
  });

  if (!result.ok) {
    return NextResponse.json({ error: result.code }, { status: result.status, headers });
  }
  return new NextResponse(Buffer.from(result.audio), {
    status: 200,
    headers: {
      ...headers,
      "Content-Type": "audio/mpeg",
      "Content-Disposition": 'attachment; filename="preview.mp3"',
    },
  });
}
