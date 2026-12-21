export const LOCALES = [
  "ar", "de", "es", "fr", "hi", "id", "it", "ja", "ko", "nl", "pt-br", "ru", "th", "tr", "vi", "zh-cn", "zh-tw",
] as const;

export type Locale = (typeof LOCALES)[number];

export const LOCALE_TAGS: Record<Locale | "en", string> = {
  en: "en",
  ar: "ar",
  de: "de",
  es: "es",
  fr: "fr",
  hi: "hi",
  id: "id",
  it: "it",
  ja: "ja",
  ko: "ko",
  nl: "nl",
  "pt-br": "pt-BR",
  ru: "ru",
  th: "th",
  tr: "tr",
  vi: "vi",
  "zh-cn": "zh-CN",
  "zh-tw": "zh-TW",
};

export const LOCALE_NAMES: Record<Locale | "en", string> = {
  en: "English",
  ar: "العربية",
  de: "Deutsch",
  es: "Español",
  fr: "Français",
  hi: "हिन्दी",
  id: "Bahasa Indonesia",
  it: "Italiano",
  ja: "日本語",
  ko: "한국어",
  nl: "Nederlands",
  "pt-br": "Português (Brasil)",
  ru: "Русский",
  th: "ไทย",
  tr: "Türkçe",
  vi: "Tiếng Việt",
  "zh-cn": "简体中文",
  "zh-tw": "繁體中文",
};

export const OG_LOCALES: Record<Locale | "en", string> = {
  en: "en_US", ar: "ar_AR", de: "de_DE", es: "es_ES", fr: "fr_FR", hi: "hi_IN", id: "id_ID", it: "it_IT",
  ja: "ja_JP", ko: "ko_KR", nl: "nl_NL", "pt-br": "pt_BR", ru: "ru_RU", th: "th_TH", tr: "tr_TR", vi: "vi_VN",
  "zh-cn": "zh_CN", "zh-tw": "zh_TW",
};

export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}

export function localeFromPath(pathname: string): Locale | "en" {
  const first = pathname.split("/")[1] || "";
  return isLocale(first) ? first : "en";
}

export function stripLocale(pathname: string): string {
  const first = pathname.split("/")[1] || "";
  if (!isLocale(first)) return pathname || "/";
  const rest = pathname.slice(first.length + 1);
  return rest || "/";
}

export function localizedPath(locale: Locale | "en", path: string): string {
  if (/^(https?:|mailto:|tel:|#)/.test(path)) return path;
  const clean = path.startsWith("/") ? path : `/${path}`;
  if (locale === "en") return clean;
  return clean === "/" ? `/${locale}` : `/${locale}${clean}`;
}

/** Routes that stay in English and are excluded from localized URLs and search expansion. */
export const UNTRANSLATED_PREFIXES = [
  "/api",
  "/appsumo",
  "/uninstall",
  "/uninstall-feedback",
  "/feedback",
  "/contact",
  "/account",
  "/private",
  "/_next",
];

export const LEGAL_PATHS = ["/privacy-policy", "/terms-of-use", "/terms-of-service"];

export function isExcludedPath(path: string) {
  return UNTRANSLATED_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
}
