import { hasEdition } from "@/lib/i18n/coverage";
import { headers } from "next/headers";
import { availableLocales } from "@/lib/i18n/translate-server";
import { languageAlternates } from "@/lib/i18n/translate-core";
import { isExcludedPath, LEGAL_PATHS, stripLocale } from "@/lib/i18n/locales";
import routes from "@/data/i18n/routes.json";

const SITE = "https://www.ai-readers.com";
const known = new Set(routes.map((route) => route.path));

export default function AlternateLinks() {
  let path = "/";
  try {
    path = headers().get("x-reader-path") || "/";
  } catch {
    return null;
  }
  const clean = stripLocale(path).replace(/\/$/, "") || "/";
  if (!known.has(clean) || isExcludedPath(clean) || LEGAL_PATHS.includes(clean)) return null;
  const languages = languageAlternates(clean, SITE, availableLocales().filter(l=>hasEdition(l,clean)));
  return (
    <>
      {Object.entries(languages).map(([language, href]) => (
        <link key={language} rel="alternate" hrefLang={language} href={href} />
      ))}
    </>
  );
}
