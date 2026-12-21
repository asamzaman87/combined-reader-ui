import { pageMetadata } from "@/app/page-metadata";
import ReviewSections from "@/components/review/review-sections";
import { reviewFor } from "@/data/review-content";
import Link from "next/link";
import { Typography } from "@mui/material";
import GrowthPage, { Section } from "@/components/growth/page-shell";
import PdfReader from "@/components/documents/pdf-reader";

export const metadata = pageMetadata(
  "/pdf-reader-aloud",
  "Free PDF Reader Aloud: Listen to a PDF Online | AI Readers",
  "Open a PDF in your browser, choose a page range, check the reading order and listen with a Microsoft neural voice or a browser voice. Files are read on your device.",
);

export default function PdfReaderPage() {
  return (
    <GrowthPage
      title="Listen to a PDF aloud online"
      intro="Open a text-based PDF, preview the extracted text in page order, and listen to the pages you choose."
      links={[
        { href: "/free-text-to-speech", label: "Free text to speech" },
        { href: "/google-reader", label: "Google Reader for PDFs and documents" },
        { href: "/gemini-reader", label: "Gemini Reader for PDFs and documents" },
        { href: "/text-to-audiobook", label: "Turn chapters into an audiobook" },
        { href: "/epub-reader-aloud", label: "Listen to an EPUB" },
      ]}
    >
      <PdfReader />
      <Section title="Try the sample">
        <Typography>
          Select “Load the sample PDF”. It is a one-page file titled “The last ferry”. The preview includes the heading and the paragraph: “The last ferry left the island at dusk. As the lighthouse blinked twice, Nina unfolded the map and found a second route home.” It also includes the practice instructions at the bottom. Delete those instructions if you only want the story.
        </Typography>
        <Typography><a href="/reading-sample.pdf" download>Download the sample PDF</a></Typography>
      </Section>
      <Section title="Scanned and protected PDFs">
        <Typography>A scanned page is an image. If no selectable text is found, the reader says so. Use optical character recognition to create a searchable copy, then check names and column order.</Typography>
        <Typography>Password-protected files cannot be opened here. Use an unlocked copy you are allowed to read.</Typography>
        <Typography>Multi-column layouts can be extracted in an unexpected order. Review the preview and rearrange the text before playback.</Typography>
      </Section>
    <ReviewSections sections={reviewFor("/pdf-reader-aloud")} />
    </GrowthPage>
  );
}
