import { configureLocale, currentLocale, translateText, translateProps, translateChildren, localizeHref, languageAlternates, localeActive, type Dictionary } from "./translate-core";
import { isLocale } from "./locales";
import routes from "@/data/i18n/routes.json";

export { currentLocale, translateText, translateProps, translateChildren, localizeHref, languageAlternates, localeActive };

const SITE = "https://www.ai-readers.com";
const paths = routes.map((route) => route.path);

declare global {
  interface Window {
    __READER_I18N__?: { locale: string; dictionary: Dictionary };
  }
}

let configured: unknown;

export function prepareLocale() {
  if (typeof window === "undefined") return "en";
  const payload = window.__READER_I18N__;
  const locale = payload && isLocale(payload.locale) ? payload.locale : "en";
  const key = payload || "en";
  if (key !== configured) {
    configureLocale(locale, payload?.dictionary || null, SITE, paths);
    configured = key;
  }
  return locale;
}

export function translatedProps(type: unknown, props: Record<string, unknown> | null | undefined) {
  prepareLocale();
  return translateProps(type, props);
}

export function loadDictionary(_locale: string): Dictionary | null {
  return typeof window === "undefined" ? null : window.__READER_I18N__?.dictionary || null;
}

export function availableLocales() {
  return [] as string[];
}
