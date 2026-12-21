import Link from "next/link";
import { Box, Typography } from "@mui/material";
import { pageMetadata } from "@/app/page-metadata";
import ExpansionPage, { Section } from "@/components/expansion/expansion-page";
import articles from "@/data/articles.json";
import gapPages from "@/data/gap/pages.json";

export const metadata = pageMetadata(
  "/blog",
  "Text to Speech Guides and Articles | AI Readers Blog",
  "Browse AI Readers articles about devices, voices, pronunciation, documents, study, audio files and voiceover production, with guides to reader extensions and provider comparisons.",
);

const DRAFTS = [
  { href: "/blog/how-to-convert-text-to-speech", title: "How to convert text to speech with clearer dates, lists and pauses", description: "Rewrite dates, lists and pauses before generating audio.", group: "Voices and pronunciation" },
  { href: "/blog/how-to-read-pdf-aloud", title: "How to read a PDF aloud", description: "Handle selectable text, two-column pages and scanned pages.", group: "Documents and study" },
  { href: "/blog/text-to-speech-for-students", title: "Text to speech for students", description: "Listen to a handout, an EPUB chapter or review notes.", group: "Documents and study" },
];

const GROUP_ORDER = ["Devices and browsers", "Voices and pronunciation", "Documents and study", "Audio files and production"];

function anchor(group: string) {
  return group.toLowerCase().replace(/[^a-z0-9]+/g, "-");
}

export default function BlogIndexPage() {
  const entries = [
    ...DRAFTS,
    ...articles.map((article) => ({ href: article.path, title: article.title, description: article.description, group: article.group })),
  ];
  const blog = gapPages.find((page) => page.path === "/blog");
  const providerSections = (blog?.sections || []).filter((section) => section.title === "Guides for the nine reader extensions" || section.title === "Provider comparisons");

  return (
    <ExpansionPage
      title="Text to speech guides and articles"
      intro={`Find an article by task. This index lists ${entries.length} articles, including the guides to converting text to speech, reading a PDF aloud and using text to speech for students. Guides to the reader extensions and provider comparisons are listed separately.`}
      crumbs={[{ href: "/blog", label: "Blog" }]}
      links={[
        { href: "/help", label: "Help center" },
        { href: "/install", label: "Install a reader extension" },
        { href: "/alternatives", label: "Text to speech alternatives" },
        { href: "/languages", label: "Text to speech languages" },
      ]}
      wide
    >
      <Box component="nav" aria-label="Article groups">
        <Box component="ul" sx={{ display: "flex", flexWrap: "wrap", gap: 2, listStyle: "none", p: 0, m: 0 }}>
          {GROUP_ORDER.map((group) => <li key={group}><a href={`#${anchor(group)}`}>{group}</a></li>)}
          <li><a href="#provider-guides">Provider guides</a></li>
        </Box>
      </Box>
      {GROUP_ORDER.map((group) => (
        <Section key={group} title={group} id={anchor(group)}>
          <Box component="ul" sx={{ m: 0, pl: 3 }}>
            {entries.filter((entry) => entry.group === group).map((entry) => (
              <li key={entry.href}>
                <Link href={entry.href}>{entry.title}</Link>
                <Typography variant="body2" color="text.secondary">{entry.description}</Typography>
              </li>
            ))}
          </Box>
        </Section>
      ))}
      <Section title="Provider guides" id="provider-guides">
        <Typography>These guides describe individual reader extensions and compare providers. They are separate from the articles above.</Typography>
        {providerSections.map((section) => (
          <Box key={section.title}>
            <Typography component="h3" variant="subtitle1" gutterBottom>{section.title}</Typography>
            <Box component="ul" sx={{ m: 0, pl: 3 }}>
              {section.blocks.flatMap((block) => ("items" in block && Array.isArray(block.items) ? Array.from<string | { href: string; label: string }>(block.items).map(item => typeof item === "string" ? item : `[${item.label}](${item.href})`) : [])).map((item) => {
                const match = /^\[([^\]]+)\]\(([^)]+)\)(.*)$/.exec(item);
                return (
                  <li key={item}>
                    {match ? <><Link href={match[2]}>{match[1]}</Link>{match[3]}</> : item}
                  </li>
                );
              })}
            </Box>
          </Box>
        ))}
        <Typography>
          <Link href="/help/text-to-speech-not-working">Text to speech is not working</Link> · <Link href="/read-webpages-aloud">Read web pages aloud</Link> · <Link href="/text-to-speech-chrome-extensions">Text to speech Chrome extensions</Link>
        </Typography>
      </Section>
    </ExpansionPage>
  );
}
