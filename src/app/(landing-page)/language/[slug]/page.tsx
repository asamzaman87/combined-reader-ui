import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Box, Typography } from "@mui/material";
import { pageMetadata } from "@/app/page-metadata";
import ExpansionPage, { Section } from "@/components/expansion/expansion-page";
import LanguagePlayer from "@/components/expansion/language-player";
import ListeningTest from "@/components/expansion/listening-test";
import SampleClips from "@/components/expansion/sample-clips";
import LanguageSpeechPreview from "@/components/expansion/language-speech-preview";
import { VOICE_BY_ID, voiceLabel } from "@/lib/server-voice/voice-catalog";
import { AI_LANGUAGES as languages, AI_LANG_TAGS as LANG_TAGS, type AiLanguage } from "@/data/expansion/all-languages";
import { LANGUAGE_VOICES } from "@/data/expansion/language-voices";
import findings from "@/data/expansion/ai-language-findings.json";

const FINDINGS = findings as Record<string, string>;

type Language = AiLanguage;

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

function relatedLanguages(slug: string) {
  const index = languages.findIndex((item) => item.slug === slug);
  const picks: Language[] = [];
  const nearby = slug === "chinese" ? ["cantonese"] : slug === "cantonese" ? ["chinese"] : [];
  for (const item of nearby) {
    const found = languages.find((language) => language.slug === item);
    if (found) picks.push(found);
  }
  for (let offset = 1; picks.length < 8 && offset < languages.length; offset++) {
    const next = languages[(index + offset) % languages.length];
    if (next.slug !== slug && !picks.some((item) => item.slug === next.slug)) picks.push(next);
  }
  return picks;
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
  const related = relatedLanguages(language.slug);
  const previewVoices = voices.flatMap((id) => {
    const voice = VOICE_BY_ID.get(id);
    return voice ? [{ id, label: voiceLabel(voice), locale: voice.locale }] : [];
  });

  const links = [
    { href: "/languages", label: `All ${languages.length} text to speech languages` },
    { href: "/free-text-to-speech", label: "Free text to speech with any listed voice" },
    { href: "/text-to-mp3", label: `Download ${language.languageName} speech as MP3` },
    { href: "/voices", label: "AI voice library" },
    { href: "/install", label: "Choose a reader extension to install" },
    ...nearby.map((slug) => ({ href: `/language/${slug}`, label: `${others.find((item) => item.slug === slug)?.languageName} text to speech` })),
    { href: `https://www.gpt-reader.com/chatgpt-read-aloud/${language.slug}`, label: `Listen to a ChatGPT reply in ${language.languageName} with GPT Reader` },
  ];

  if (language.added) {
    return (
      <ExpansionPage
        title={language.h1}
        intro={language.intro}
        crumbs={[{ href: "/languages", label: "Languages" }, { href: `/language/${language.slug}`, label: language.languageName }]}
        faqs={language.faqs}
        links={links}
      >
        <Section title={`Listen to your own ${language.languageName} text`}>
          <Typography>
            Choose a {language.languageName} voice and a speed, edit the passage, and generate audio. This is live synthesis: audio is created from the text currently in the editor when you request it. It is separate from recorded clips on extension product pages, which are English samples.
          </Typography>
          <LanguageSpeechPreview
            key={language.slug}
            initialText={language.samples[0].text}
            voices={previewVoices}
            direction={direction}
            lang={tag}
            languageName={language.languageName}
            filename={`${language.slug}-text-to-speech`}
          />
        </Section>

        <Section title="Two original examples and their English meanings">
          {language.samples.map((sample) => (
            <Box key={sample.label} sx={{ p: 2, border: 1, borderColor: "divider", borderRadius: 2 }}>
              <Typography component="h3" variant="subtitle1" gutterBottom>{sample.label}</Typography>
              <Typography dir={direction} lang={tag} sx={{ fontSize: "1.15rem", whiteSpace: "pre-wrap", textAlign: direction === "rtl" ? "right" : "left", unicodeBidi: "plaintext" }}>
                {sample.text}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>English meaning: {sample.englishMeaning}</Typography>
            </Box>
          ))}
          <Typography variant="body2" color="text.secondary">
            The English meaning is provided for reference. The player reads the {language.languageName} text as written and does not translate it. Copy either example into the editable passage above to hear it.
          </Typography>
        </Section>

        <Section title="Pronunciation issue and rewrite">
          <Typography sx={{ unicodeBidi: "plaintext" }}><strong>Original:</strong> <span dir={direction} lang={tag}>{language.edgeCase.text}</span></Typography>
          <Typography sx={{ unicodeBidi: "plaintext" }}><strong>Rewrite:</strong> <span dir={direction} lang={tag}>{language.edgeCase.rewritten}</span></Typography>
          <Typography>{language.edgeCase.explanation}</Typography>
          <LanguageSpeechPreview
            key={language.slug}
            initialText={language.edgeCase.rewritten}
            voices={previewVoices}
            direction={direction}
            lang={tag}
            languageName={language.languageName}
            filename={`${language.slug}-rewrite`}
            textLabel="Rewrite to compare (editable)"
          />
        </Section>

        <Section title="Voices and provider options">
          <Box component="ul" sx={{ m: 0, pl: 3 }}>
            {previewVoices.map((voice) => (
              <li key={voice.id}>{voice.label} · voice ID <code>{voice.id}</code></li>
            ))}
          </Box>
          <Typography>{language.regionalNote}</Typography>
        </Section>

        <Section title={`Troubleshooting ${language.languageName} playback`}>
          <Box component="ul" sx={{ m: 0, pl: 3 }}>
            {(language.troubleshooting || []).map((item) => <li key={item}>{item}</li>)}
          </Box>
          <Typography>
            More checks are on the <Link href="/help/text-to-speech-not-working">text to speech troubleshooting guide</Link>.
          </Typography>
        </Section>

        <Section title={`Which reader should I use to keep listening in ${language.languageName}?`}>
          <Typography>
            Use the player above to hear {language.languageName} with Microsoft neural voices. For longer documents, PDFs and saved audio, continue in a reader extension or with a voice installed on your device. The extensions on AI Readers use their own voices. The recorded clips on each product page are English samples, so they do not show how that extension reads {language.languageName}.
          </Typography>
          <Typography component="div">
            <ol>
              {language.setup.map((step) => <li key={step}>{step}</li>)}
              <li>Compare installation options on the <Link href="/install">extension chooser</Link>.</li>
              <li>To hear a ChatGPT answer in {language.languageName}, use <a href={`https://www.gpt-reader.com/chatgpt-read-aloud/${language.slug}`}>GPT Reader’s {language.languageName} read-aloud guide</a>.</li>
            </ol>
          </Typography>
        </Section>

        <Section title="Related languages">
          <Box component="ul" sx={{ m: 0, pl: 3 }}>
            {related.map((item) => (
              <li key={item.slug}><Link href={`/language/${item.slug}`}>{item.languageName} text to speech</Link></li>
            ))}
          </Box>
          <Typography><Link href="/languages">Browse and filter all {languages.length} language guides</Link></Typography>
        </Section>
      </ExpansionPage>
    );
  }

  return (
    <ExpansionPage
      title={language.h1}
      intro={language.intro}
      crumbs={[{ href: "/languages", label: "Languages" }, { href: `/language/${language.slug}`, label: language.languageName }]}
      faqs={language.faqs}
      links={links}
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
            On December 20, 2026, each recording above was passed through an automatic transcription service, and the result was compared with the sample text. Automatic transcription can differ from what a listener hears.
          </Typography>
        </Section>
      )}

      <Section title={`Listen to ${language.languageName} with Microsoft neural voices`}>
        <Typography>
          The player starts with {voiceLabel(VOICE_BY_ID.get(voices[0])!)}. Each voice below generated an MP3 from sample text in this language on December 20, 2026. Choose a sample or edit the text, then generate each reading.
        </Typography>
        <LanguagePlayer samples={samples} options={options} direction={direction} lang={tag} slug={language.slug} />
        <Typography component="h3" variant="subtitle1">Choose a voice and playback speed</Typography>
        <LanguageSpeechPreview
          key={language.slug}
          initialText={language.samples[0].text}
          voices={previewVoices}
          direction={direction}
          lang={tag}
          languageName={language.languageName}
          filename={`${language.slug}-text-to-speech`}
        />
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
        <Typography sx={{ unicodeBidi: "plaintext" }}><strong>Original:</strong> <span dir={direction} lang={tag}>{language.edgeCase.text}</span></Typography>
        <Typography sx={{ unicodeBidi: "plaintext" }}><strong>Rewrite:</strong> <span dir={direction} lang={tag}>{language.edgeCase.rewritten}</span></Typography>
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

      <Section title="Related languages">
        <Box component="ul" sx={{ m: 0, pl: 3 }}>
          {related.map((item) => (
            <li key={item.slug}><Link href={`/language/${item.slug}`}>{item.languageName} text to speech</Link></li>
          ))}
        </Box>
        <Typography><Link href="/languages">Browse and filter all {languages.length} language guides</Link></Typography>
      </Section>
    </ExpansionPage>
  );
}
