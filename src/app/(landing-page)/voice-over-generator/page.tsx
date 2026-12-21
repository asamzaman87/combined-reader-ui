import { Box, Typography } from "@mui/material";
import { pageMetadata } from "@/app/page-metadata";
import ExpansionPage, { Section } from "@/components/expansion/expansion-page";
import { ContentSections, pathOf, type ToolContent } from "@/components/expansion/content-sections";
import TimedVoiceover from "@/components/expansion/timed-voiceover";
import tools from "@/data/expansion/tools.json";

const content = (tools as ToolContent[]).find((item) => pathOf(item.url) === "/voice-over-generator")!;

export const metadata = pageMetadata("/voice-over-generator", content.title, content.description);

export default function Page() {
  return (
    <ExpansionPage
      title={content.h1}
      intro={content.intro}
      crumbs={[{ href: "/voice-over-generator", label: "Voice over generator" }]}
      faqs={content.faqs}
      links={[
        ...content.links,
        { href: "/youtube-voice-over", label: "YouTube voice over with scene timing" },
        { href: "/voices/announcer", label: "Announcer voices" },
        { href: "https://www.gpt-reader.com/chatgpt-voice-over", label: "Turn a ChatGPT reply into a voiceover" },
      ]}
    >
      <Section title="Write, time and download the voice-over">
        <TimedVoiceover mode="voiceover" initialText={content.example?.text} />
      </Section>
      {content.example && (
        <Section title={content.example.label}>
          <Box sx={{ p: 2, bgcolor: "action.hover", borderRadius: 2 }}>
            <Typography sx={{ whiteSpace: "pre-wrap" }}>{content.example.text}</Typography>
          </Box>
        </Section>
      )}
      <ContentSections sections={content.sections} />
    </ExpansionPage>
  );
}
