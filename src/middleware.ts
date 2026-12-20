import { NextRequest, NextResponse } from "next/server";

export function middleware(request: NextRequest) {
  const url = request.nextUrl.clone();
  const host = (request.headers.get("host") || url.hostname).split(":")[0].toLowerCase();
  if (host === "ai-readers.com" && ["GET", "HEAD"].includes(request.method)) {
    url.hostname = "www.ai-readers.com";
    url.protocol = "https:";
    url.port = "";
    return NextResponse.redirect(url, 308);
  }
  return NextResponse.next();
}

export const config = { matcher: ["/((?!api/|_next/|\\.well-known/).*)"] };
