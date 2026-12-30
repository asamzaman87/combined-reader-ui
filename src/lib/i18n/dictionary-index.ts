import type { Dictionary } from "@/lib/i18n/translate-core";
import { BROKEN_STRINGS } from "./broken-strings";

const dictionary0: Dictionary = require("@/data/i18n/dictionaries/ar.json");
const dictionary1: Dictionary = require("@/data/i18n/dictionaries/de.json");
const dictionary2: Dictionary = require("@/data/i18n/dictionaries/es.json");
const dictionary3: Dictionary = require("@/data/i18n/dictionaries/fr.json");
const dictionary4: Dictionary = require("@/data/i18n/dictionaries/id.json");
const dictionary5: Dictionary = require("@/data/i18n/dictionaries/it.json");
const dictionary6: Dictionary = require("@/data/i18n/dictionaries/nl.json");
const dictionary7: Dictionary = require("@/data/i18n/dictionaries/pt-br.json");
const dictionary8: Dictionary = require("@/data/i18n/dictionaries/ru.json");
const dictionary9: Dictionary = require("@/data/i18n/dictionaries/tr.json");

export const DICTIONARIES: Record<string, Dictionary> = {
  "ar": dictionary0,
  "de": dictionary1,
  "es": dictionary2,
  "fr": dictionary3,
  "id": dictionary4,
  "it": dictionary5,
  "nl": dictionary6,
  "pt-br": dictionary7,
  "ru": dictionary8,
  "tr": dictionary9,
  "hi": require("@/data/i18n/dictionaries/hi.json"),
  "ja": require("@/data/i18n/dictionaries/ja.json"),
  "ko": require("@/data/i18n/dictionaries/ko.json"),
  "th": require("@/data/i18n/dictionaries/th.json"),
  "vi": require("@/data/i18n/dictionaries/vi.json"),
  "zh-cn": require("@/data/i18n/dictionaries/zh-cn.json"),
  "zh-tw": require("@/data/i18n/dictionaries/zh-tw.json"),
};

// Hand-written Arabic that replaces damaged machine translations in ar.json.
const ARABIC_CORRECTIONS: { strings: Record<string, string>; templates: Record<string, string> } = require("@/data/i18n/arabic-corrections.json");

Object.assign(DICTIONARIES.ar.strings, ARABIC_CORRECTIONS.strings);
DICTIONARIES.ar.templates = DICTIONARIES.ar.templates?.map((item) => ({
  ...item,
  target: ARABIC_CORRECTIONS.templates[item.source] ?? item.target,
}));

for (const [locale, strings] of Object.entries(BROKEN_STRINGS)) {
  Object.assign(DICTIONARIES[locale].strings, strings);
}

// Hand-written replacements for damaged machine translations in the other languages.
// Applied last, so they also win over the generated labels and headings above.
const CORRECTIONS: Record<string, { strings: Record<string, string>; templates: Record<string, string> }> = {
  "de": require("@/data/i18n/german-corrections.json"),
  "es": require("@/data/i18n/spanish-corrections.json"),
  "fr": require("@/data/i18n/french-corrections.json"),
  "id": require("@/data/i18n/indonesian-corrections.json"),
  "it": require("@/data/i18n/italian-corrections.json"),
  "nl": require("@/data/i18n/dutch-corrections.json"),
  "pt-br": require("@/data/i18n/brazilian-portuguese-corrections.json"),
  "ru": require("@/data/i18n/russian-corrections.json"),
  "tr": require("@/data/i18n/turkish-corrections.json"),
};

for (const [locale, corrections] of Object.entries(CORRECTIONS)) {
  const dictionary = DICTIONARIES[locale];
  Object.assign(dictionary.strings, corrections.strings);
  dictionary.templates = dictionary.templates?.map((item) => ({
    ...item,
    target: corrections.templates[item.source] ?? item.target,
  }));
}
