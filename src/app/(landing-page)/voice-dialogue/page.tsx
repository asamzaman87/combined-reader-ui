import { pageMetadata } from "@/app/page-metadata";
import ReviewSections from "@/components/review/review-sections";
import { reviewFor } from "@/data/review-content";
import { Typography } from "@mui/material";
import Link from "next/link";
import GrowthPage, { Section } from "@/components/growth/page-shell";
import Dialogue from "@/components/documents/dialogue";

export const metadata = pageMetadata(
  "/voice-dialogue",
  "Two Voice Text to Speech: Dialogue Preview | AI Readers",
  "Write lines for two speakers, assign a Microsoft neural voice or browser voice to each speaker, preview the dialogue in order and download an MP3.",
);

export default function DialoguePage() {
  return (
    <GrowthPage
      title="Two-voice text to speech dialogue"
      intro="Edit lines for Speaker A and Speaker B, choose a different Microsoft neural voice for each, and play the conversation continuously. You can download the dialogue as an MP3."
      links={[
        { href: "/compare-voices", label: "Compare recorded extension voices" },
        { href: "/free-text-to-speech", label: "Free text to speech" },
        { href: "/gpt-reader", label: "ChatGPT Reader" },
      ]}
    >
      <Dialogue />
      <Section title="Example dialogue">
        <Typography>Speaker A: “Did the last ferry leave already?”</Typography>
        <Typography>Speaker B: “Yes, at dusk. Nina found a second route home.”</Typography>
        <Typography>Lines play from top to bottom. Empty lines are skipped. Question marks and exclamation marks stay in the text so the voice can use them for intonation. If a line fails, playback stops and names that line.</Typography>
        <Typography>With Microsoft neural voices, the generated dialogue can be downloaded as voice-dialogue.mp3. Browser voice playback does not create a downloadable file. For a single passage, use <Link href="/text-to-mp3">text to MP3</Link>.</Typography>
      </Section>
    <ReviewSections sections={reviewFor("/voice-dialogue")} />
    </GrowthPage>
  );
}
