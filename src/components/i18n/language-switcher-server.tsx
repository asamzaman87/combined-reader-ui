import { hasEdition } from "@/lib/i18n/coverage";
import { headers } from "next/headers";
import LanguageSwitcher from "./language-switcher";
import { localeFromPath, stripLocale } from "@/lib/i18n/locales";
import { availableLocales } from "@/lib/i18n/translate-server";

export default function LanguageSwitcherServer() {
  let pathname = "/";
  let localeHeader = "";
  try {
    const requestHeaders = headers();
    pathname = requestHeaders.get("x-reader-path") || "/";
    localeHeader = requestHeaders.get("x-reader-locale") || "en";
  } catch {
    pathname = "/";
  }
  const base = stripLocale(pathname).replace(/\/$/, "") || "/";
  const locale = localeHeader && localeHeader !== "en" ? localeHeader : localeFromPath(pathname);
  return <LanguageSwitcher currentPath={base} currentLocale={locale} available={availableLocales().filter(l=>hasEdition(l,base))} />;
}
