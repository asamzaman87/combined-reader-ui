import original from "./ai-languages.json";
import added from "./ai-languages-added.json";

type Sample = { label: string; text: string; englishMeaning: string };
type Edge = { text: string; rewritten: string; explanation: string };

export type AiLanguage = {
  slug: string;
  languageName: string;
  nativeName: string;
  title: string;
  description: string;
  h1: string;
  intro: string;
  direction: string;
  script: string;
  lang?: string;
  locale?: string;
  added?: boolean;
  samples: Sample[];
  edgeCase: Edge;
  regionalNote: string;
  setup: string[];
  troubleshooting?: string[];
  faqs: { question: string; answer: string }[];
};

export const AI_LANGUAGES: AiLanguage[] = [...(original as AiLanguage[]), ...(added as AiLanguage[])]
  .sort((a, b) => a.languageName.localeCompare(b.languageName, "en"));

export const AI_LANGUAGE_COUNT = AI_LANGUAGES.length;

export const AI_LANG_TAGS: Record<string, string> = {
  arabic: "ar", bengali: "bn", cantonese: "yue", chinese: "zh", dutch: "nl", english: "en",
  filipino: "fil", french: "fr", german: "de", hindi: "hi", indonesian: "id", italian: "it",
  japanese: "ja", korean: "ko", persian: "fa", polish: "pl", portuguese: "pt", russian: "ru",
  spanish: "es", tamil: "ta", telugu: "te", thai: "th", turkish: "tr", ukrainian: "uk",
  urdu: "ur", vietnamese: "vi",
  ...Object.fromEntries((added as AiLanguage[]).map((item) => [item.slug, item.lang || item.slug])),
};
