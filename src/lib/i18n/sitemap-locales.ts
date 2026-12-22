import { hasEdition } from "@/lib/i18n/coverage";
import type { MetadataRoute } from "next";
import { availableLocales } from "./translate-server";
import { LOCALES, LOCALE_TAGS, LEGAL_PATHS, isExcludedPath, localizedPath, isLocale } from "./locales";

const SITE = "https://www.ai-readers.com";

export function localizedSitemap(entries: MetadataRoute.Sitemap): MetadataRoute.Sitemap {
  const supported = availableLocales().filter(isLocale);
  const seen = new Set<string>();
  const english = entries.filter((entry) => {
    if (seen.has(entry.url)) return false;
    seen.add(entry.url);
    return true;
  });
  const output: MetadataRoute.Sitemap = [];
  for (const entry of english) {
    const path = entry.url.startsWith(SITE) ? entry.url.slice(SITE.length) || "/" : "";
    const clean = path.replace(/\/$/, "") || "/";
    const locales = supported.filter(l=>hasEdition(l,clean));
    const translatable = path.startsWith("/") && !LEGAL_PATHS.includes(clean) && !isExcludedPath(clean);
    if (!translatable || !locales.length) {
      output.push(entry);
      continue;
    }
    const languages: Record<string, string> = {
      en: SITE + clean,
      "x-default": SITE + clean,
    };
    for (const locale of locales) languages[LOCALE_TAGS[locale]] = SITE + localizedPath(locale, clean);
    output.push({ ...entry, url: SITE + (clean === "/" ? "/" : clean), alternates: { languages } });
    for (const locale of locales) {
      output.push({
        ...entry,
        url: SITE + localizedPath(locale, clean),
        alternates: { languages },
      });
    }
  }
  return output;
}

export const supportedLocales = LOCALES;
