"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { LOCALES, LOCALE_NAMES, LOCALE_TAGS, localizedPath, isExcludedPath, LEGAL_PATHS, isLocale, stripLocale, type Locale } from "@/lib/i18n/locales";
import routes from "@/data/i18n/routes.json";

const knownPaths = new Set(routes.map((route) => route.path));

const LABELS: Record<Locale | "en", string> = {
  en: "Language",
  ar: "اللغة",
  de: "Sprache",
  es: "Idioma",
  fr: "Langue",
  hi: "भाषा",
  id: "Bahasa",
  it: "Lingua",
  ja: "言語",
  ko: "언어",
  nl: "Taal",
  "pt-br": "Idioma",
  ru: "Язык",
  th: "ภาษา",
  tr: "Dil",
  vi: "Ngôn ngữ",
  "zh-cn": "语言",
  "zh-tw": "語言",
};

function pagePath(pathname: string | null, fallback: string) {
  if (!pathname) return fallback;
  // Server rendering of a rewritten locale route can report the internal path.
  const internal = pathname.match(/^\/localized\/[^/]+(\/.*)?$/);
  const path = internal ? internal[1] || "/" : stripLocale(pathname);
  return path.replace(/\/$/, "") || "/";
}

export default function LanguageSwitcher({ currentPath, currentLocale, available, coverage = [] }: {
  currentPath: string;
  currentLocale: string;
  available: string[];
  coverage?: { locales: string[]; missing: string[] }[];
}) {
  const current: Locale | "en" = isLocale(currentLocale) ? currentLocale : "en";
  // The root layout is not rendered again on client navigation.
  const base = pagePath(usePathname(), currentPath);
  const [hash, setHash] = useState("");

  useEffect(() => {
    const update = () => {
      const value = window.location.hash;
      setHash(/^#[A-Za-z][\w:.-]*$/.test(value) ? value : "");
    };
    update();
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, [base]);

  if (isExcludedPath(base) || !knownPaths.has(base)) return null;

  const unavailable = new Set(coverage.filter((group) => group.missing.includes(base)).flatMap((group) => group.locales));
  const options: (Locale | "en")[] = ["en", ...LOCALES.filter((locale) => available.includes(locale) && !unavailable.has(locale))];
  return (
    <nav aria-label={LABELS[current]} className="reader-language-switcher" dir={current === "ar" ? "rtl" : "ltr"}>
      <details>
        <summary>
          <span>{LABELS[current]}: </span>
          <span lang={LOCALE_TAGS[current]}>{LOCALE_NAMES[current]}</span>
        </summary>
        <ul>
          {options.map((locale) => {
            const legal = LEGAL_PATHS.includes(base);
            const href = `${localizedPath(locale, base)}${hash}`;
            return (
              <li key={locale}>
                <a
                  href={href}
                  hrefLang={LOCALE_TAGS[locale]}
                  lang={LOCALE_TAGS[locale]}
                  aria-current={locale === current ? "page" : undefined}
                  data-legal={legal ? "true" : undefined}
                >
                  {LOCALE_NAMES[locale]}
                </a>
              </li>
            );
          })}
        </ul>
      </details>
    </nav>
  );
}
