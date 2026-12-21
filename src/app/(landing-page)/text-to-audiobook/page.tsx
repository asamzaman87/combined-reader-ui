import { pageMetadata } from "@/app/page-metadata";
import ReviewSections from "@/components/review/review-sections";
import { reviewFor } from "@/data/review-content";
import Link from "next/link";
import { Typography } from "@mui/material";
import GrowthPage, { Section } from "@/components/growth/page-shell";
import Audiobook from "@/components/documents/audiobook";

export const metadata = pageMetadata(
  "/text-to-audiobook",
  "Text to Audiobook Free: Turn Chapters into Audio | AI Readers",
  "Split text into chapters, listen with Microsoft neural voices or browser voices, download a chapter as MP3, and optionally remember your chapter in this browser.",
);

export default function AudiobookPage() {
  return (
    <GrowthPage
      title="Turn chapters into a free audiobook preview"
      intro="Paste a story divided into chapters, listen one chapter at a time, and choose whether this browser remembers where you stopped."
      links={[
        { href: "/pdf-reader-aloud", label: "Listen to a PDF aloud" },
        { href: "/epub-reader-aloud", label: "Listen to an EPUB" },
        { href: "/compare-voices", label: "Compare recorded extension voices" },
        { href: "/gpt-reader", label: "ChatGPT Reader for saved audio" },
      ]}
    >
      <Audiobook />
      <Section title="Original two-chapter sample">
        <Typography>The editor starts with The Last Ferry. Chapter 1 follows Nina as the ferry leaves. Chapter 2 follows her over the hill toward a bridge. Each chapter can be played separately.</Typography>
        <Typography>Your position is stored only if you select “Remember my chapter and text in this browser”. Clearing that option removes the saved copy.</Typography>
      </Section>
      <Section title="Saving audio">
        <Typography>A chapter generated with a Microsoft neural voice can be downloaded as an MP3 from the controls above. Playback with a browser voice cannot be downloaded as a file. Reader extensions such as <Link href="/gpt-reader">ChatGPT Reader</Link> can also save audio, and their free downloads are limited to about five minutes of audio.</Typography>
      </Section>
    <ReviewSections sections={reviewFor("/text-to-audiobook")} />
    </GrowthPage>
  );
}
