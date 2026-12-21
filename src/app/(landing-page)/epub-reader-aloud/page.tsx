import { pageMetadata } from "@/app/page-metadata";
import ReviewSections from "@/components/review/review-sections";
import { reviewFor } from "@/data/review-content";
import { Typography } from "@mui/material";
import GrowthPage, { Section } from "@/components/growth/page-shell";
import EpubReader from "@/components/documents/epub-reader";

export const metadata = pageMetadata(
  "/epub-reader-aloud",
  "EPUB Text to Speech: Listen to an EPUB Online | AI Readers",
  "Open a DRM-free EPUB in your browser, move between chapters and listen with a Microsoft neural voice or a browser voice. Scripts and external content are removed from the extracted text.",
);

export default function EpubReaderPage() {
  return (
    <GrowthPage
      title="Listen to an EPUB online"
      intro="Open a DRM-free ebook, choose a chapter from its reading order and listen to the chapter text."
      links={[
        { href: "/text-to-audiobook", label: "Text to audiobook with saved position" },
        { href: "/pdf-reader-aloud", label: "Listen to a PDF aloud" },
        { href: "/free-text-to-speech", label: "Free text to speech" },
      ]}
    >
      <EpubReader />
      <Section title="Sample book">
        <Typography>
          “Load the sample book” opens an original two-chapter EPUB called The Last Ferry. Chapter 1 begins “The last ferry left the island at dusk.” Chapter 2, “The Second Route,” begins “At the top of the hill, Nina saw the lights of the village.” Use Next chapter to move between them.
        </Typography>
        <Typography><a href="/sample-book.epub" download>Download the sample EPUB</a></Typography>
      </Section>
      <Section title="Files this reader rejects">
        <Typography>Files that are not ZIP-based EPUB archives, books protected by DRM, and archives that expand beyond 60 MB show an error instead of partial text.</Typography>
        <Typography>Chapter content is converted to plain text. Scripts, embedded frames and external images are discarded and are not loaded.</Typography>
      </Section>
    <ReviewSections sections={reviewFor("/epub-reader-aloud")} />
    </GrowthPage>
  );
}
