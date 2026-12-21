import Link from "next/link";
import { Box, Typography } from "@mui/material";
import { pageMetadata } from "@/app/page-metadata";
import ExpansionPage, { Section } from "@/components/expansion/expansion-page";
import DirectoryFilter, { type DirectoryItem } from "@/components/expansion/directory-filter";
import { ContentSections, pathOf, type ToolContent } from "@/components/expansion/content-sections";
import RecordedSamples from "@/components/growth/recorded-samples";
import { VOICE_CATALOG } from "@/lib/server-voice/voice-catalog";
import { EXTENSIONS } from "@/data/extensions";
import voices from "@/data/expansion/ai-voices.json";
import tools from "@/data/expansion/tools.json";

const content = (tools as ToolContent[]).find((item) => pathOf(item.url) === "/voices")!;

export const metadata = pageMetadata("/voices", content.title, content.description);

const SENTENCE = "The last ferry leaves the harbour at six forty, and the lights along the pier come on one by one.";

const TASKS: Record<string, string> = {
  "en-US-AriaNeural": "narration, announcements, suspense",
  "en-US-JennyNeural": "announcements",
  "en-US-GuyNeural": "announcements",
  "en-IN-NeerjaNeural": "announcements",
  "en-US-ChristopherNeural": "narration",
  "en-US-DavisNeural": "calm reading",
  "en-US-BrianNeural": "calm reading",
  "en-US-ElizabethNeural": "announcements",
};

export default function VoicesPage() {
  const english = VOICE_CATALOG.filter((voice) => voice.locale.startsWith("en-"));
  const items: DirectoryItem[] = english.map((voice) => {
    const sound = [...voice.traits, voice.gender, ...voice.styles.map((style) => `${style} style`)].join(", ");
    return {
      id: voice.id,
      title: `${voice.name} · ${voice.localeName}`,
      details: `Microsoft neural voice · ${voice.gender}${voice.traits.length ? ` · ${voice.traits.join(", ")}` : ""}${voice.styles.length ? ` · styles: ${voice.styles.join(", ")}` : ""}`,
      language: "English",
      accent: voice.localeName.replace(/^.*\((.*)\)$/, "$1"),
      script: "Latin",
      sound,
      task: TASKS[voice.id] || (voice.traits.some((trait) => /deep/i.test(trait)) ? "narration" : "general reading"),
      sample: {
        src: `/voice-samples/library/${voice.id.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.mp3`,
        text: SENTENCE,
        lang: "en",
      },
      action: { href: `/free-text-to-speech?voice=${encodeURIComponent(voice.id)}`, label: `Open the generator with ${voice.name}` },
    };
  });

  return (
    <ExpansionPage
      title={content.h1}
      intro={content.intro}
      crumbs={[{ href: "/voices", label: "Voices" }]}
      faqs={content.faqs}
      links={content.links.filter((link) => !link.href.startsWith("/voices/"))}
      wide
    >
      <Section title="Voice collections">
        <Box component="ul" sx={{ columns: { xs: 2, sm: 3, md: 4 }, m: 0, pl: 3 }}>
          {voices.map((voice) => (
            <li key={voice.slug}><Link href={`/voices/${voice.slug}`}>{voice.h1}</Link></li>
          ))}
        </Box>
      </Section>
      <Section title="Microsoft neural voices for English">
        <Typography>
          Each sample reads the same sentence: “{SENTENCE}” Audio loads when you press play. Voices for other languages are listed in the <Link href="/languages">language directory</Link>.
        </Typography>
        <DirectoryFilter items={items} kind="voices" />
      </Section>
      <ContentSections sections={content.sections} skip={["Voice collections"]} />
      <Section title="Recorded voices from the reader extensions">
        <Typography>
          These clips are recordings supplied with each extension preview. They play fixed passages, which can differ between extensions, and they do not read text typed on this page.
        </Typography>
        <RecordedSamples slugs={EXTENSIONS.map((extension) => extension.slug)} labels={Object.fromEntries(EXTENSIONS.map((extension) => [extension.slug, `${extension.name} · extension recording`]))} />
        <Typography><Link href="/compare-voices">Compare two extension voices side by side</Link></Typography>
      </Section>
      <Section title="Voices for ChatGPT replies">
        <Typography>
          Named ChatGPT voices used by GPT Reader are listed on <a href="https://www.gpt-reader.com/chatgpt-voices">GPT Reader’s voice catalog</a>. To choose one for your answers, use the <a href="https://www.gpt-reader.com/chatgpt-voice-matcher">ChatGPT voice matcher</a>.
        </Typography>
      </Section>
    </ExpansionPage>
  );
}
