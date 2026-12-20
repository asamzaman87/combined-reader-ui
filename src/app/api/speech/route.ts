import { NextRequest, NextResponse } from "next/server";
import {
  configuredQuota,
  serverVoiceEnabled,
  synthesizePreview,
  MAX_PREVIEW_BYTES,
  VOICE_ALLOWLIST,
} from "@/lib/server-voice/adapter";
import { synthesizeWithAugloop } from "@/lib/server-voice/provider";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const headers = {
  "Cache-Control": "private, no-store",
  "X-Content-Type-Options": "nosniff",
};

function clientKey(request: NextRequest) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim().slice(0, 64);
  return (request.headers.get("x-real-ip") || "anon").slice(0, 64);
}

function sameSite(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (!origin) return request.headers.get("sec-fetch-site") !== "cross-site";
  try {
    return new URL(origin).host === request.headers.get("host");
  } catch {
    return false;
  }
}

export async function GET() {
  const enabled = serverVoiceEnabled();
  return NextResponse.json(
    {
      enabled,
      engine: enabled ? "server" : "device",
      serverVoice: enabled ? "enabled" : "disabled",
      provider: "Microsoft Augloop",
      voices: Object.keys(VOICE_ALLOWLIST),
    },
    { headers },
  );
}

export async function POST(request: NextRequest) {
  if (!sameSite(request)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403, headers });
  }
  let body: unknown;
  try {
    const raw = await request.text();
    if (raw.length > MAX_PREVIEW_BYTES * 2 + 2000) {
      return NextResponse.json({ error: "text_too_long" }, { status: 413, headers });
    }
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400, headers });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "invalid_json" }, { status: 400, headers });
  }

  const result = await synthesizePreview({
    body,
    enabled: serverVoiceEnabled(),
    quota: configuredQuota(),
    synthesize: synthesizeWithAugloop,
    signal: request.signal,
    client: clientKey(request),
  });

  if (!result.ok) {
    const extra: Record<string, string> = {};
    if (result.status === 429) extra["Retry-After"] = "60";
    return NextResponse.json({ error: result.code }, { status: result.status, headers: { ...headers, ...extra } });
  }

  const download = new URL(request.url).searchParams.get("download") === "1";
  return new NextResponse(Buffer.from(result.audio), {
    status: 200,
    headers: {
      ...headers,
      "Content-Type": "audio/mpeg",
      "Content-Length": String(result.audio.byteLength),
      "Content-Disposition": `${download ? "attachment" : "inline"}; filename="speech.mp3"`,
    },
  });
}
