import { Typography } from "@mui/material";
import { pageMetadata } from "@/app/page-metadata";
import ExpansionPage, { Section } from "@/components/expansion/expansion-page";
import { ContentSections, pathOf, type ToolContent } from "@/components/expansion/content-sections";
import TimedVoiceover, { type Scene } from "@/components/expansion/timed-voiceover";
import tools from "@/data/expansion/tools.json";

const content = (tools as ToolContent[]).find((item) => pathOf(item.url) === "/youtube-voice-over")!;

export const metadata = pageMetadata("/youtube-voice-over", content.title, content.description);

const SCENES: Scene[] = [
  { id: 1, name: "Intro", visual: "Title card over a rainy window", text: "Rain on the way? Here is how to pack a day bag that keeps your essentials dry.", slot: 6 },
  { id: 2, name: "Scene 1", visual: "Empty bag and liner", text: "Start with a waterproof liner inside the bag, and fold the top over twice.", slot: 8 },
  { id: 3, name: "Scene 2", visual: "Items placed in the bag", text: "Put your phone and spare socks in a sealed pouch, then add water and a snack.", slot: 8 },
  { id: 4, name: "Scene 3", visual: "Jacket on top of the bag", text: "Keep your rain jacket on top so you can reach it as soon as the weather changes.", slot: 7 },
];

export default function Page() {
  return (
    <ExpansionPage
      title={content.h1}
      intro={content.intro}
      crumbs={[{ href: "/youtube-voice-over", label: "YouTube voice over" }]}
      faqs={content.faqs}
      links={[
        ...content.links,
        { href: "/voice-over-generator", label: "Voice over generator with timing" },
        { href: "https://www.gpt-reader.com/chatgpt-youtube-voice-over", label: "Turn a ChatGPT YouTube script into narration" },
      ]}
    >
      <Section title="Scene narration and timeline">
        <TimedVoiceover mode="youtube" initialScenes={SCENES} />
      </Section>
      <ContentSections sections={content.sections} />
      <Section title="Editor import check">
        <Typography>
          The narration downloads as MP3 files, one per scene, plus a combined file and a CSV scene list. Play each downloaded MP3 before importing it, and use the CSV scene list to match each file with its scene. If your editor does not list an imported file, check that the download finished and that the file still has the .mp3 extension.
        </Typography>
      </Section>
    </ExpansionPage>
  );
}
