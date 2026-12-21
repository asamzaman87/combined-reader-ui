import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Box, Typography } from "@mui/material";
import { pageMetadata } from "@/app/page-metadata";
import ExpansionPage, { Section } from "@/components/expansion/expansion-page";
import LanguagePlayer from "@/components/expansion/language-player";
import ListeningTest from "@/components/expansion/listening-test";
import SampleClips from "@/components/expansion/sample-clips";
import { VOICE_BY_ID, voiceLabel } from "@/lib/server-voice/voice-catalog";
import languages from "@/data/expansion/ai-languages.json";
import { LANGUAGE_VOICES } from "@/data/expansion/language-voices";
import findings from "@/data/expansion/ai-language-findings.json";

const FINDINGS = findings as Record<string, string>;

type Language = (typeof languages)[number];

const LANG_TAGS: Record<string, string> = {
  arabic: "ar", bengali: "bn", cantonese: "yue", chinese: "zh", dutch: "nl", english: "en",
  filipino: "fil", french: "fr", german: "de", hindi: "hi", indonesian: "id", italian: "it",
  japanese: "ja", korean: "ko", persian: "fa", polish: "pl", portuguese: "pt", russian: "ru",
  spanish: "es", tamil: "ta", telugu: "te", thai: "th", turkish: "tr", ukrainian: "uk",
  urdu: "ur", vietnamese: "vi",
};

export const dynamicParams = false;

export function generateStaticParams() {
  return languages.map((language) => ({ slug: language.slug }));
}

function find(slug: string) {
  return languages.find((language) => language.slug === slug);
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const language = find(params.slug);
  if (!language) return {};
  return pageMetadata(`/language/${language.slug}`, language.title, language.description);
}

export default function LanguagePage({ params }: { params: { slug: string } }) {
  const language = find(params.slug) as Language | undefined;
  if (!language) notFound();
  const direction = language.direction === "rtl" ? "rtl" : "ltr";
  const tag = LANG_TAGS[language.slug] || language.slug;
  const voices = LANGUAGE_VOICES[language.slug] || [];
  const options = voices.map((voice) => ({ key: voice.replace(/[^a-z0-9]+/gi, "-").toLowerCase(), voice }));
  const samples = [
    ...language.samples,
    { label: "Pronunciation edge case", text: language.edgeCase.text, englishMeaning: language.edgeCase.explanation },
    { label: "Pronunciation-friendly rewrite", text: language.edgeCase.rewritten, englishMeaning: language.edgeCase.explanation },
  ];
  const others = languages.filter((item) => item.slug !== language.slug);
  const nearby = language.slug === "chinese" ? ["cantonese"] : language.slug === "cantonese" ? ["chinese"] : language.slug === "indian-english" ? ["hindi"] : [];

  return (
    <ExpansionPage
      title={language.h1}
      intro={language.intro}
      crumbs={[{ href: "/languages", label: "Languages" }, { href: `/language/${language.slug}`, label: language.languageName }]}
      faqs={language.faqs}
      links={[
        { href: "/languages", label: "All text to speech languages" },
        { href: "/free-text-to-speech", label: "Free text to speech with any listed voice" },
        { href: "/text-to-mp3", label: `Download ${language.languageName} speech as MP3` },
        { href: "/voices", label: "AI voice library" },
        ...nearby.map((slug) => ({ href: `/language/${slug}`, label: `${others.find((item) => item.slug === slug)?.languageName} text to speech` })),
        { href: `https://www.gpt-reader.com/chatgpt-read-aloud/${language.slug}`, label: `Listen to a ChatGPT reply in ${language.languageName} with GPT Reader` },
      ]}
    >
      <Section title={`Example output: ${language.languageName} sample read by each voice`}>
        <Typography>
          These MP3 files were generated on December 20, 2026 from the first sample below. Audio loads only when you press play.
        </Typography>
        <SampleClips
          clips={voices.map((id) => {
            const voice = VOICE_BY_ID.get(id)!;
            return {
              key: id,
              label: voiceLabel(voice),
              src: `/voice-samples/languages/${language.slug}--${id.replace(/[^a-z0-9]+/gi, "-")}.mp3`,
              transcript: language.samples[0].text,
              lang: tag,
              dir: direction,
            };
          })}
        />
      </Section>

      {FINDINGS[language.slug] && (
        <Section title={`Transcription check of the ${language.languageName} recordings`}>
          <Typography sx={{ unicodeBidi: "plaintext" }}>{FINDINGS[language.slug]}</Typography>
          <Typography variant="body2" color="text.secondary">
            On December 20, 2026, each recording above was passed through an automatic transcription service, and the result was compared with the sample text. Automatic transcription can differ from what a listener hears. The {language.languageName} samples have not yet been reviewed by a competent speaker of {language.languageName}.
          </Typography>
        </Section>
      )}

      <Section title={`Listen to ${language.languageName} with Microsoft neural voices`}>
        <Typography>
          The player starts with {voiceLabel(VOICE_BY_ID.get(voices[0])!)}. Each voice below generated an MP3 from sample text in this language on December 20, 2026. Choose a sample or edit the text, then generate each reading.
        </Typography>
        <LanguagePlayer samples={samples} options={options} direction={direction} lang={tag} slug={language.slug} />
      </Section>

      <Section title="Sample text and English meaning">
        {language.samples.map((sample) => (
          <Box key={sample.label} sx={{ p: 2, border: 1, borderColor: "divider", borderRadius: 2 }}>
            <Typography component="h3" variant="subtitle1" gutterBottom>{sample.label}</Typography>
            <Typography dir={direction} lang={tag} sx={{ fontSize: "1.15rem", whiteSpace: "pre-wrap", textAlign: direction === "rtl" ? "right" : "left", unicodeBidi: "plaintext" }}>
              {sample.text}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>English meaning: {sample.englishMeaning}</Typography>
          </Box>
        ))}
        <Typography variant="body2" color="text.secondary">The English meaning is provided for reference. The player reads the text as written and does not translate it.</Typography>
      </Section>

      <Section title="Pronunciation edge case">
        <Typography dir={direction} lang={tag} sx={{ unicodeBidi: "plaintext" }}><strong>Original:</strong> {language.edgeCase.text}</Typography>
        <Typography dir={direction} lang={tag} sx={{ unicodeBidi: "plaintext" }}><strong>Rewrite:</strong> {language.edgeCase.rewritten}</Typography>
        <Typography>{language.edgeCase.explanation}</Typography>
        <ListeningTest
          initialText={language.edgeCase.rewritten}
          options={options.slice(0, 2)}
          direction={direction}
          lang={tag}
          textLabel="Rewrite to compare (editable)"
          filename={`${language.slug}-rewrite`}
          matchLoudnessDefault
        />
      </Section>

      <Section title="Voices and regional options">
        <Box component="ul" sx={{ m: 0, pl: 3 }}>
          {voices.map((id) => {
            const voice = VOICE_BY_ID.get(id);
            return voice ? <li key={id}>{voiceLabel(voice)}{voice.traits.length ? ` · described by the voice service as ${voice.traits.join(", ").toLowerCase()}` : ""}</li> : null;
          })}
        </Box>
        <Typography>{language.regionalNote}</Typography>
        {language.slug === "english" && (
          <Typography>
            Accent collections: <Link href="/voices/american">American accent generator</Link>, <Link href="/voices/british">British accent generator</Link>, <Link href="/voices/australian">Australian accent generator</Link> and <Link href="/voices/indian-english">Indian English text to speech</Link>.
          </Typography>
        )}
      </Section>

      <Section title={`Which reader should I install to keep listening in ${language.languageName}?`}>
        <Typography>
          Use the comparison above to decide how {language.languageName} sounds with these Microsoft neural voices. For longer documents, PDFs and saved audio, continue in a reader extension. The nine extensions on AI Readers use their own voices, and the recorded clips on each product page are English samples, so they do not show how that extension reads {language.languageName}.
        </Typography>
        <Typography component="div">
          <ol>
            {language.setup.map((step) => <li key={step}>{step}</li>)}
            <li>Open <Link href="/clipchamp-reader">Clipchamp Reader</Link>, whose published samples use Microsoft neural voices named Ava, Andrew and Emma, or compare all nine products on the <Link href="/#browse-extensions">extension list</Link>.</li>
            <li>Before relying on an extension for {language.languageName}, paste a short {language.languageName} passage into it and check the voice list it offers.</li>
            <li>To hear a ChatGPT answer in {language.languageName}, use <a href={`https://www.gpt-reader.com/chatgpt-read-aloud/${language.slug}`}>GPT Reader’s {language.languageName} read-aloud guide</a>.</li>
          </ol>
        </Typography>
      </Section>

      <Section title="More languages">
        <Box component="ul" sx={{ columns: { xs: 2, sm: 3 }, m: 0, pl: 3 }}>
          {others.map((item) => (
            <li key={item.slug}><Link href={`/language/${item.slug}`}>{item.languageName}</Link></li>
          ))}
        </Box>
      </Section>
    </ExpansionPage>
  );
}
