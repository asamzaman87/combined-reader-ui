import { pageMetadata } from "@/app/page-metadata";
import ReviewSections from "@/components/review/review-sections";
import { reviewFor } from "@/data/review-content";
import Link from "next/link";
import { Typography } from "@mui/material";
import GrowthPage, { Section } from "@/components/growth/page-shell";
import PdfReader from "@/components/documents/pdf-reader";

export const metadata = pageMetadata(
  "/naturalreader-alternative",
  "Free NaturalReader Alternative for Listening to Text | AI Readers",
  "Compare NaturalReader’s published features with AI Readers browser tools and extensions, including PDF listening, voices and MP3 downloads.",
);

export default function NaturalReaderAlternativePage() {
  return (
    <GrowthPage
      title="A free NaturalReader alternative for reading aloud"
      intro="If you want to listen to a PDF or pasted text without starting in NaturalReader, try the browser tools here and choose a reader extension for provider voices."
      links={[
        { href: "/pdf-reader-aloud", label: "PDF reader aloud" },
        { href: "/compare-voices", label: "Compare recorded voices" },
        { href: "/free-text-to-speech", label: "Free text to speech" },
        { href: "/epub-reader-aloud", label: "EPUB reader aloud" },
        { href: "/speechify-alternative", label: "Speechify alternative" },
      ]}
    >
      <Section title="What NaturalReader publishes">
        <Typography>
          NaturalReader’s <a href="https://help.naturalreaders.com/en/articles/8854700-plans-pricing-personal-version" rel="noopener noreferrer">personal plans and pricing article</a>, dated November 12, 2026, lists Lite at $13.90 a month or $79 a year, Plus at $20.90 a month or $119 a year, and Pro at $25.90 a month or $159 a year, in US dollars. Those plans support PDF, EPUB, DOC, DOCX, PPT, PPTX and other files, and include OCR for images and scanned documents.
        </Typography>
        <Typography>
          Its <a href="https://help.naturalreaders.com/en/articles/8823770-voices-languages-tts-and-stt-limits-personal-version" rel="noopener noreferrer">voices and limits article</a>, dated December 7, 2026, says the free plan includes unlimited use of free voices, 20,000 characters a day of listening with Lite voices, and 4,000 shared characters a day with Plus and cloned voices. It says the free plan cannot convert to MP3 and does not include OCR. Downloaded MP3s made with paid voices are permitted for personal use only. Prices and limits can change, so check those pages before choosing a plan.
        </Typography>
        <Typography>Checked on December 20, 2026.</Typography>
      </Section>
      <Section title="What you can do here">
        <Typography component="div">
          <ul>
            <li>Listen to pasted text with browser voices on the <Link href="/free-text-to-speech">free text-to-speech page</Link>, without an account.</li>
            <li>Extract text from a text-based PDF locally with the tool below.</li>
            <li>Open a DRM-free <Link href="/epub-reader-aloud">EPUB</Link> and move between chapters.</li>
            <li>Hear recorded extension voices on <Link href="/compare-voices">the comparison page</Link>.</li>
            <li>Save audio through a reader extension. ChatGPT Reader, Google Reader and Claude Reader limit free downloads to about five minutes.</li>
          </ul>
        </Typography>
        <Typography>NaturalReader’s paid plans include OCR. The PDF tool on this site does not perform optical character recognition, so scanned pages need OCR elsewhere first. If you need MP3 conversion from a web editor or image OCR, a NaturalReader subscription may fit that task better.</Typography>
      </Section>
      <PdfReader compact />
    <ReviewSections sections={reviewFor("/naturalreader-alternative")} />
    </GrowthPage>
  );
}
