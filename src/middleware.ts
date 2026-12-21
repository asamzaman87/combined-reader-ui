import { NextRequest, NextResponse } from "next/server";
import { isLocale, isExcludedPath, stripLocale } from "@/lib/i18n/locales";

export function middleware(request: NextRequest) {
  const url = request.nextUrl.clone();
  const host = (request.headers.get("host") || url.hostname).split(":")[0].toLowerCase();
  if (host === "ai-readers.com" && ["GET", "HEAD"].includes(request.method)) {
    url.hostname = "www.ai-readers.com";
    url.protocol = "https:";
    url.port = "";
    return NextResponse.redirect(url, 308);
  }

  const pathname = request.nextUrl.pathname;
  if (pathname === "/localized" || pathname.startsWith("/localized/")) {
    return new NextResponse(null, { status: 404 });
  }

  const segments = pathname.split("/").filter(Boolean);
  const first = segments[0] || "";
  if (isLocale(first.toLowerCase()) && first === first.toLowerCase()) {
    const rest = "/" + segments.slice(1).join("/");
    if (isExcludedPath(rest === "/" && segments.length === 1 ? "/" : rest.replace(/\/$/, "") || "/")) {
      return new NextResponse(null, { status: 404 });
    }
    const target = request.nextUrl.clone();
    target.pathname = `/localized/${first}${rest === "/" ? "" : rest.replace(/\/$/, "")}`;
    const headers = new Headers(request.headers);
    headers.set("x-reader-locale", first);
    headers.set("x-reader-path", stripLocale(pathname));
    return NextResponse.rewrite(target, { request: { headers } });
  }

  const headers = new Headers(request.headers);
  headers.set("x-reader-locale", "en");
  headers.set("x-reader-path", pathname);
  return NextResponse.next({ request: { headers } });
}

export const config = { matcher: ["/((?!api/|_next/|\\.well-known/).*)"] };
