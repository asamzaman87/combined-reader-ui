import { Box, Typography } from "@mui/material";
import { pageMetadata } from "@/app/page-metadata";
import ExpansionPage, { Section } from "@/components/expansion/expansion-page";
import { ContentSections, pathOf, type ToolContent } from "@/components/expansion/content-sections";
import DocxReader from "@/components/documents/docx-reader";
import tools from "@/data/expansion/tools.json";

const content = (tools as ToolContent[]).find((item) => pathOf(item.url) === "/word-reader-aloud")!;

export const metadata = pageMetadata("/word-reader-aloud", content.title, content.description);

export default function Page() {
  return (
    <ExpansionPage
      title={content.h1}
      intro={content.intro}
      crumbs={[{ href: "/word-reader-aloud", label: "Read a Word document aloud" }]}
      faqs={content.faqs}
      links={[
        ...content.links,
        { href: "https://www.gpt-reader.com/chatgpt-word-reader", label: "Read Word documents aloud with ChatGPT and GPT Reader" },
        { href: "https://www.gpt-reader.com/chatgpt-script-to-word", label: "Format a ChatGPT narration script for Word" },
      ]}
    >
      <Section title="Open your document">
        <DocxReader />
      </Section>
      {content.example && (
        <Section title={content.example.label}>
          <Box sx={{ p: 2, bgcolor: "action.hover", borderRadius: 2 }}>
            <Typography sx={{ whiteSpace: "pre-wrap" }}>{content.example.text}</Typography>
          </Box>
          <Typography variant="body2"><a href="/word-sample.docx" download>Download word-sample.docx</a></Typography>
        </Section>
      )}
      <ContentSections sections={content.sections} />
      <Section title="Transcription">
        <Typography>
          To turn a recording into text, use <a href="https://www.gpt-reader.com/transcribe-audio-chrome">audio transcription in GPT Reader</a>.
        </Typography>
      </Section>
    </ExpansionPage>
  );
}
