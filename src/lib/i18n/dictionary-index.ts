import type { Dictionary } from "@/lib/i18n/translate-core";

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
  "ar": dictionary0 as unknown as Dictionary,
  "de": dictionary1 as unknown as Dictionary,
  "es": dictionary2 as unknown as Dictionary,
  "fr": dictionary3 as unknown as Dictionary,
  "id": dictionary4 as unknown as Dictionary,
  "it": dictionary5 as unknown as Dictionary,
  "nl": dictionary6 as unknown as Dictionary,
  "pt-br": dictionary7 as unknown as Dictionary,
  "ru": dictionary8 as unknown as Dictionary,
  "tr": dictionary9 as unknown as Dictionary,
};
