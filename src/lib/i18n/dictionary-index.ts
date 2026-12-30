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
