import { hasEdition } from "@/lib/i18n/coverage";
import { headers } from "next/headers";
import LanguageSwitcher from "./language-switcher";
import { localeFromPath, stripLocale, isExcludedPath, type Locale } from "@/lib/i18n/locales";
import { availableLocales } from "@/lib/i18n/translate-server";
import routes from "@/data/i18n/routes.json";

type Coverage = { locales: Locale[]; missing: string[] }[];

let coverage: Coverage | null = null;

function localeCoverage(locales: readonly Locale[]): Coverage {
  if (coverage) return coverage;
  const paths = routes.map((route) => route.path).filter((path) => !isExcludedPath(path));
  const groups = new Map<string, Coverage[number]>();
  for (const locale of locales) {
    const missing = paths.filter((path) => !hasEdition(locale, path));
    if (!missing.length) continue;
    const key = missing.join("\n");
    const group = groups.get(key);
    if (group) group.locales.push(locale);
    else groups.set(key, { locales: [locale], missing });
  }
  coverage = Array.from(groups.values());
  return coverage;
}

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
  const locales = availableLocales();
  return <LanguageSwitcher currentPath={base} currentLocale={locale} available={locales} coverage={localeCoverage(locales)} />;
}
