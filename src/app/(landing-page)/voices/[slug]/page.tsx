import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Box, Typography } from "@mui/material";
import { pageMetadata } from "@/app/page-metadata";
import ExpansionPage, { Section } from "@/components/expansion/expansion-page";
import ListeningTest from "@/components/expansion/listening-test";
import LanguagePlayer from "@/components/expansion/language-player";
import CharacterHandoff from "@/components/expansion/character-handoff";
import SampleClips from "@/components/expansion/sample-clips";
import { VOICE_BY_ID, voiceLabel } from "@/lib/server-voice/voice-catalog";
import voices from "@/data/expansion/ai-voices.json";
import { VOICE_PAGE_OPTIONS } from "@/data/expansion/voice-options";
import voiceFindings from "@/data/expansion/ai-voice-findings.json";

const VOICE_FINDINGS = voiceFindings as Record<string, string>;

export const dynamicParams = false;

export function generateStaticParams() {
  return voices.map((voice) => ({ slug: voice.slug }));
}

function find(slug: string) {
  return voices.find((voice) => voice.slug === slug);
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const voice = find(params.slug);
  if (!voice) return {};
  return pageMetadata(`/voices/${voice.slug}`, voice.title, voice.description);
}

const EXTRA_LINKS: Record<string, { href: string; label: string }[]> = {
  narrator: [{ href: "/text-to-audiobook", label: "Turn chapters into an audiobook" }, { href: "/epub-reader-aloud", label: "Read an EPUB aloud" }],
  character: [{ href: "/voice-dialogue", label: "Two-voice dialogue tool" }],
  "indian-english": [{ href: "/language/hindi", label: "Hindi text to speech" }, { href: "/language/english", label: "English text to speech" }],
  american: [{ href: "/language/english", label: "English text to speech with US and UK voices" }, { href: "/voices/british", label: "British accent generator" }],
  british: [{ href: "/voices/american", label: "American accent generator" }, { href: "/language/english", label: "English text to speech" }],
  australian: [{ href: "/gemini-text-to-speech", label: "Gemini Reader US, UK and Australian recordings" }],
  calm: [{ href: "/text-to-audiobook", label: "Text to audiobook" }],
  deep: [{ href: "/voice-over-generator", label: "Voice over generator with timing" }],
  female: [{ href: "/voices/male", label: "Male text to speech" }],
  male: [{ href: "/voices/female", label: "Female text to speech" }],
  announcer: [{ href: "/youtube-voice-over", label: "YouTube voice over with scene timing" }],
  scary: [{ href: "/voice-dialogue", label: "Two-voice dialogue" }],
};

export default function VoicePage({ params }: { params: { slug: string } }) {
  const voice = find(params.slug);
  if (!voice) notFound();
  const options = VOICE_PAGE_OPTIONS[voice.slug] || [];
  const samples = [
    { label: "Main script", text: voice.script, englishMeaning: "" },
    ...(voice.alternateScript ? [{ label: "Second script", text: voice.alternateScript, englishMeaning: "" }] : []),
  ];
  return (
    <ExpansionPage
      title={voice.h1}
      intro={voice.intro}
      crumbs={[{ href: "/voices", label: "Voices" }, { href: `/voices/${voice.slug}`, label: voice.h1 }]}
      faqs={voice.faqs}
      links={[
        { href: "/voices", label: "AI voice library" },
        { href: "/compare-voices", label: "Compare recorded voices from nine reader extensions" },
        { href: "/free-text-to-speech", label: "Free text to speech" },
        ...(EXTRA_LINKS[voice.slug] || []),
        ...voices.filter((item) => item.slug !== voice.slug).slice(0, 4).map((item) => ({ href: `/voices/${item.slug}`, label: item.h1 })),
        { href: `https://www.gpt-reader.com/chatgpt-voice/${voice.slug}`, label: `Prepare a ChatGPT reply for a ${voice.slug.replace("-", " ")} reading in GPT Reader` },
      ]}
    >
      <Section title="Example recordings of the main script">
        <Typography>
          These MP3 files were generated on December 20, 2026{voice.slug === "character" ? " from each character’s lines" : " from the main script below"}. Turn on loudness matching to compare them at a similar volume.
        </Typography>
        <SampleClips
          clips={options.map((option) => {
            const catalog = VOICE_BY_ID.get(option.voice);
            const name = [
              voice.slug,
              option.voice.replace(/[^a-z0-9]+/gi, "-").toLowerCase(),
              option.style || "",
              option.pitch ? `pitch${option.pitch.replace("%", "")}`.replace("-", "minus") : "",
              option.rate ? `rate${option.rate.replace(".", "-")}` : "",
            ].filter(Boolean).join("--");
            const extras = [
              option.style ? `${option.style} style` : "",
              option.pitch ? `pitch ${option.pitch}` : "",
              option.rate ? `speed ${option.rate}x` : "",
            ].filter(Boolean);
            const lines = voice.script.split("\n").filter((line) => line.trim());
            const transcript = voice.slug === "character"
              ? lines.filter((line) => line.startsWith(option.voice.includes("Emma") ? "Pip" : "Ondo")).map((line) => line.replace(/^[^:]+:\s*[“"]?|[”"]$/g, "")).join(" ")
              : voice.script;
            return {
              key: option.key,
              label: option.label || `${catalog ? voiceLabel(catalog) : option.voice}${extras.length ? ` · ${extras.join(" · ")}` : ""}`,
              src: `/voice-samples/styles/${name}.mp3`,
              transcript,
              note: option.note,
              lang: "en",
            };
          })}
        />
        {VOICE_FINDINGS[voice.slug] && (
          <Typography variant="body2">
            <strong>Checked on December 20, 2026:</strong> {VOICE_FINDINGS[voice.slug]}
          </Typography>
        )}
      </Section>

      <Section title="Listening test with your own text">
        <Typography>
          All readings use the same text and play at the same generation speed unless an option says otherwise. Loudness matching lowers louder clips during playback so differences in volume do not make one voice seem stronger. Downloaded MP3 files keep their original volume.
        </Typography>
        <LanguagePlayer samples={samples} options={options} direction="ltr" lang="en" slug={`voice-${voice.slug}`} />
        <Typography variant="body2" color="text.secondary">
          These are Microsoft neural voices generated by Microsoft’s speech service. They are separate from the voices inside the reader extensions. Recorded extension voices can be compared on <Link href="/compare-voices">Compare voices</Link>.
        </Typography>
      </Section>

      {voice.slug === "character" && (
        <Section title="Assign a voice to each character">
          <CharacterHandoff script={voice.script} />
        </Section>
      )}

      {voice.slug === "deep" && (
        <Section title="Pitch and speed">
          <Typography>
            A lower pitch changes how deep a voice sounds. Slowing playback makes speech longer without lowering its pitch in the same way. The Christopher option with pitch lowered by 10% keeps the speed at 1x, so you can hear the pitch change on its own.
          </Typography>
          <ListeningTest initialText={voice.alternateScript || voice.script} options={options.filter((option) => option.voice === "en-US-ChristopherNeural")} filename="deep-voice-directions" />
        </Section>
      )}

      <Section title="Scripts">
        <Box sx={{ p: 2, bgcolor: "action.hover", borderRadius: 2 }}>
          <Typography component="h3" variant="subtitle1" gutterBottom>Main script</Typography>
          <Typography sx={{ whiteSpace: "pre-wrap" }}>{voice.script}</Typography>
        </Box>
        {voice.alternateScript && (
          <Box sx={{ p: 2, bgcolor: "action.hover", borderRadius: 2 }}>
            <Typography component="h3" variant="subtitle1" gutterBottom>Second script</Typography>
            <Typography sx={{ whiteSpace: "pre-wrap" }}>{voice.alternateScript}</Typography>
          </Box>
        )}
      </Section>

      <Section title="What to listen for">
        <Box component="ul" sx={{ m: 0, pl: 3 }}>
          {voice.listenFor.map((item) => <li key={item}>{item}</li>)}
        </Box>
      </Section>

      <Section title="How to reproduce this result">
        <Box component="ol" sx={{ m: 0, pl: 3 }}>
          {voice.reproduce.map((item) => <li key={item}>{item}</li>)}
        </Box>
      </Section>

      <Section title="Other voice collections">
        <Box component="ul" sx={{ columns: { xs: 2, sm: 3 }, m: 0, pl: 3 }}>
          {voices.filter((item) => item.slug !== voice.slug).map((item) => (
            <li key={item.slug}><Link href={`/voices/${item.slug}`}>{item.slug === "indian-english" ? "Indian English" : item.slug[0].toUpperCase() + item.slug.slice(1)}</Link></li>
          ))}
        </Box>
      </Section>
    </ExpansionPage>
  );
}
