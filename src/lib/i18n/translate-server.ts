const { headers } = require("next/headers");
import { configureLocale, currentLocale, translateText, translateProps, translateChildren, localizeHref, languageAlternates, localeActive, type Dictionary } from "./translate-core";
import { isLocale, LOCALES } from "./locales";
import routes from "@/data/i18n/routes.json";
import { DICTIONARIES } from "./dictionary-index";

export { currentLocale, translateText, translateProps, translateChildren, localizeHref, languageAlternates, localeActive };

const SITE = "https://www.ai-readers.com";
const paths = routes.map((route) => route.path);
const cache = new Map<string, Dictionary | null>();

export function loadDictionary(locale: string): Dictionary | null {
  if (!isLocale(locale)) return null;
  if (cache.has(locale)) return cache.get(locale) || null;
  const dictionary = DICTIONARIES[locale] || null;
  cache.set(locale, dictionary);
  return dictionary;
}

export function availableLocales() {
  return LOCALES.filter((locale) => {
    const dictionary = loadDictionary(locale);
    return Boolean(dictionary);
  });
}

function requestLocale() {
  try {
    const value = headers().get("x-reader-locale") || "en";
    return isLocale(value) ? value : "en";
  } catch {
    return "en";
  }
}

export function prepareLocale() {
  const locale = requestLocale();
  configureLocale(locale, loadDictionary(locale), SITE, paths);
  return locale;
}

// Resolve the request locale before any element is translated.
const originalTranslateProps = translateProps;
export function translatedProps(type: unknown, props: Record<string, unknown> | null | undefined) {
  prepareLocale();
  return originalTranslateProps(type, props);
}
