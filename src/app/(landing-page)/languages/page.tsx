import Link from "next/link";
import { Box, Typography } from "@mui/material";
import { pageMetadata } from "@/app/page-metadata";
import ExpansionPage, { Section } from "@/components/expansion/expansion-page";
import DirectoryFilter, { type DirectoryItem } from "@/components/expansion/directory-filter";
import { ContentSections, pathOf, type ToolContent } from "@/components/expansion/content-sections";
import { VOICE_CATALOG } from "@/lib/server-voice/voice-catalog";
import { LANGUAGE_VOICES } from "@/data/expansion/language-voices";
import { AI_LANGUAGES as languages, AI_LANG_TAGS } from "@/data/expansion/all-languages";
import fs from "node:fs";
import path from "node:path";
import tools from "@/data/expansion/tools.json";

const content = (tools as ToolContent[]).find((item) => pathOf(item.url) === "/languages")!;

export const metadata = pageMetadata("/languages", content.title, content.description);

const SCRIPTS: Record<string, string> = {
  arabic: "Arabic", persian: "Arabic", urdu: "Arabic", pashto: "Arabic",
  hebrew: "Hebrew",
  amharic: "Ethiopic",
  burmese: "Myanmar",
  georgian: "Georgian",
  greek: "Greek",
  gujarati: "Gujarati",
  kannada: "Kannada",
  khmer: "Khmer",
  lao: "Lao",
  malayalam: "Malayalam",
  sinhala: "Sinhala",
  bulgarian: "Cyrillic", kazakh: "Cyrillic", macedonian: "Cyrillic", mongolian: "Cyrillic", serbian: "Cyrillic",
  marathi: "Devanagari", nepali: "Devanagari",
  bengali: "Bengali",
  cantonese: "Chinese characters", chinese: "Chinese characters",
  hindi: "Devanagari",
  japanese: "Japanese",
  korean: "Hangul",
  russian: "Cyrillic", ukrainian: "Cyrillic",
  tamil: "Tamil",
  telugu: "Telugu",
  thai: "Thai",
};

const TAGS: Record<string, string> = {
  arabic: "ar", bengali: "bn", cantonese: "yue", chinese: "zh", hindi: "hi", japanese: "ja",
  korean: "ko", persian: "fa", russian: "ru", tamil: "ta", telugu: "te", thai: "th",
  ukrainian: "uk", urdu: "ur",
  ...AI_LANG_TAGS,
};

function hasSample(file: string) {
  return fs.existsSync(path.join(process.cwd(), "public", file));
}

export default function LanguagesPage() {
  const items: DirectoryItem[] = [];
  for (const language of languages) {
    const seen = new Set<string>();
    for (const id of LANGUAGE_VOICES[language.slug]) {
      const voice = VOICE_CATALOG.find((item) => item.id === id);
      if (!voice || seen.has(voice.locale)) continue;
      seen.add(voice.locale);
      const samplePath = `/voice-samples/languages/${language.slug}--${id.replace(/[^a-z0-9]+/gi, "-")}.mp3`;
      items.push({
        id: `${language.slug}-${voice.locale}`,
        title: `${language.languageName} · ${voice.localeName}`,
        href: `/language/${language.slug}`,
        details: `${voice.locale} · ${language.nativeName} · voices: ${LANGUAGE_VOICES[language.slug].filter((item) => item.startsWith(voice.locale)).map((item) => VOICE_CATALOG.find((entry) => entry.id === item)?.name).join(", ")}${language.added ? " · live generation on the language page" : ""}`,
        language: language.languageName,
        accent: voice.localeName.replace(/^.*\((.*)\)$/, "$1"),
        script: SCRIPTS[language.slug] || language.script || "Latin",
        ...(hasSample(samplePath) ? { sample: {
          src: samplePath,
          text: language.samples[0].text,
          lang: TAGS[language.slug],
          dir: language.direction === "rtl" ? "rtl" as const : "ltr" as const,
        } } : {}),
        action: { href: `/free-text-to-speech?voice=${encodeURIComponent(id)}`, label: `Use ${voice.name} in the free text to speech tool` },
      });
    }
  }
  for (const voice of VOICE_CATALOG.filter((item) => ["en-AU", "en-IN"].includes(item.locale))) {
    if (items.some((item) => item.id === `english-${voice.locale}`)) continue;
    items.push({
      id: `english-${voice.locale}`,
      title: `English · ${voice.localeName}`,
      href: voice.locale === "en-AU" ? "/voices/australian" : "/voices/indian-english",
      details: `${voice.locale} · English accent`,
      language: "English",
      accent: voice.localeName.replace(/^.*\((.*)\)$/, "$1"),
      script: "Latin",
      action: { href: `/free-text-to-speech?voice=${encodeURIComponent(voice.id)}`, label: `Use ${voice.name} in the free text to speech tool` },
    });
  }

  return (
    <ExpansionPage
      title={content.h1}
      intro={content.intro}
      crumbs={[{ href: "/languages", label: "Languages" }]}
      faqs={content.faqs}
      links={content.links.filter((link) => !link.href.startsWith("/language/"))}
      wide
    >
      <Section title="Language directory">
        <Typography>
          The directory lists {languages.length} languages that can generate speech on this site with Microsoft neural voices. Where a recorded sample is published, it plays the first passage from that language’s guide, and audio loads when you press play. Languages without a recorded clip offer live generation on their language page. Search by language name, or filter by script.
        </Typography>
        <DirectoryFilter items={items} kind="languages" />
      </Section>
      <Section title={`Language guides (${languages.length})`}>
        <Box component="ul" sx={{ columns: { xs: 2, sm: 3, md: 4 }, m: 0, pl: 3 }}>
          {languages.map((language) => (
            <li key={language.slug}>
              <Link href={`/language/${language.slug}`}>{language.languageName}</Link>{" "}
              <span lang={TAGS[language.slug]} dir={language.direction === "rtl" ? "rtl" : "ltr"}>{language.nativeName}</span>
            </li>
          ))}
        </Box>
      </Section>
      <ContentSections sections={content.sections} skip={["Languages with guides"]} />
      <Section title="Pronunciation in ChatGPT answers">
        <Typography>
          To check how a ChatGPT answer is read in another language, use the <a href="https://www.gpt-reader.com/chatgpt-language-test">ChatGPT language test on GPT Reader</a>.
        </Typography>
      </Section>
    </ExpansionPage>
  );
}
