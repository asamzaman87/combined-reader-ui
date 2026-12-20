import { pageMetadata } from "@/app/page-metadata";
import { Typography } from "@mui/material";
import GrowthPage, { Section } from "@/components/growth/page-shell";
import Dialogue from "@/components/documents/dialogue";

export const metadata = pageMetadata(
  "/voice-dialogue",
  "Two Voice Text to Speech: Dialogue Preview | AI Readers",
  "Write lines for two speakers, assign a browser voice to each speaker and preview the dialogue in order.",
);

export default function DialoguePage() {
  return (
    <GrowthPage
      title="Two-voice text to speech dialogue"
      intro="Edit lines for Speaker A and Speaker B, choose a different browser voice for each, and play the conversation continuously."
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
        <Typography>Export is not available from this browser preview. Use an extension if you need a saved audio file, and check its download limits.</Typography>
      </Section>
    </GrowthPage>
  );
}
