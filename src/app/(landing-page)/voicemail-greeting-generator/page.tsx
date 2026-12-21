import { Box, Typography } from "@mui/material";
import { pageMetadata } from "@/app/page-metadata";
import ExpansionPage, { Section } from "@/components/expansion/expansion-page";
import { ContentSections, pathOf, type ToolContent } from "@/components/expansion/content-sections";
import TimedVoiceover from "@/components/expansion/timed-voiceover";
import tools from "@/data/expansion/tools.json";

const content = (tools as ToolContent[]).find((item) => pathOf(item.url) === "/voicemail-greeting-generator")!;

export const metadata = pageMetadata("/voicemail-greeting-generator", content.title, content.description);

export default function Page() {
  return (
    <ExpansionPage
      title={content.h1}
      intro={content.intro}
      crumbs={[{ href: "/voicemail-greeting-generator", label: "Voicemail greeting generator" }]}
      faqs={content.faqs}
      links={[
        ...content.links,
        { href: "/voice-over-generator", label: "Voice over generator" },
        { href: "https://www.gpt-reader.com/chatgpt-voicemail-greeting", label: "Write and read a voicemail greeting with ChatGPT" },
      ]}
    >
      <Section title="Edit and download the greeting">
        <TimedVoiceover mode="voicemail" initialText={content.example?.text} />
      </Section>
      {content.example && (
        <Section title={content.example.label}>
          <Box sx={{ p: 2, bgcolor: "action.hover", borderRadius: 2 }}>
            <Typography sx={{ whiteSpace: "pre-wrap" }}>{content.example.text}</Typography>
          </Box>
        </Section>
      )}
      <ContentSections sections={content.sections} />
      <Section title="File format checked on December 20, 2026">
        <Typography>
          Downloaded greetings are MP3 files. A generated test file was identified as MPEG Layer III audio, mono, 24 kHz, at 48 kbps. Voicemail services accept different formats, lengths and file sizes. Check the upload instructions for your provider, and call the number after uploading to hear the greeting that callers receive.
        </Typography>
      </Section>
    </ExpansionPage>
  );
}
