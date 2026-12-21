import { Box, Typography } from "@mui/material";
import { Section } from "./expansion-page";

export type ContentSection = {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  steps?: string[];
};

export type ToolContent = {
  url: string;
  title: string;
  description: string;
  h1: string;
  intro: string;
  sections: ContentSection[];
  example: { label: string; text: string } | null;
  faqs: { question: string; answer: string }[];
  links: { href: string; label: string }[];
};

export function ContentSections({ sections, skip = [] }: { sections: ContentSection[]; skip?: string[] }) {
  return (
    <>
      {sections.filter((section) => !skip.includes(section.heading)).map((section) => (
        <Section key={section.heading} title={section.heading}>
          {section.paragraphs.map((paragraph) => <Typography key={paragraph}>{paragraph}</Typography>)}
          {section.steps && section.steps.length > 0 && (
            <Box component="ol" sx={{ m: 0, pl: 3 }}>
              {section.steps.map((step) => <li key={step}>{step}</li>)}
            </Box>
          )}
          {section.bullets && section.bullets.length > 0 && (
            <Box component="ul" sx={{ m: 0, pl: 3 }}>
              {section.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}
            </Box>
          )}
        </Section>
      ))}
    </>
  );
}

export function pathOf(url: string) {
  return url.replace(/^https?:\/\/[^/]+/, "") || "/";
}
