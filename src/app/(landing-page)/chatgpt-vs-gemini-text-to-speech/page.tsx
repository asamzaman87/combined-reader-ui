import { pageMetadata } from "@/app/page-metadata";
import ReviewSections from "@/components/review/review-sections";
import { reviewFor } from "@/data/review-content";
import Link from "next/link";
import { Typography } from "@mui/material";
import GrowthPage, { Section } from "@/components/growth/page-shell";
import RecordedSamples from "@/components/growth/recorded-samples";

export const metadata = pageMetadata(
  "/chatgpt-vs-gemini-text-to-speech",
  "Free Text to Speech with Gemini and ChatGPT AI Voices | AI Readers",
  "Listen to recorded ChatGPT Reader and Gemini Reader samples, compare file details, browser support and download limits, and choose an extension.",
);

export default function ChatGptVsGeminiPage() {
  return (
    <GrowthPage
      title="ChatGPT vs Gemini text to speech"
      intro="Hear the recorded samples published for ChatGPT Reader and Gemini Reader, then compare how each extension is installed and how audio downloads are limited."
      links={[
        { href: "/gpt-reader", label: "ChatGPT Reader extension" },
        { href: "/gemini-reader", label: "Gemini Reader extension" },
        { href: "/compare-voices", label: "Compare any two reader voices" },
        { href: "/chatgpt-text-to-speech", label: "ChatGPT text to speech guide" },
        { href: "/gemini-text-to-speech", label: "Gemini text to speech guide" },
        { href: "/claude-vs-chatgpt-read-aloud", label: "Claude vs ChatGPT read aloud" },
      ]}
    >
      <Section title="Recorded samples">
        <Typography>
          These are the sample files already published on this site. Checked on December 20, 2026: the ChatGPT Reader clips are AAC audio in M4A files lasting about 5.2 to 6.3 seconds. The Gemini Reader clips are AAC audio in M4A files lasting about 2.3 to 2.6 seconds. Because the durations differ, do not assume both sets read the same passage.
        </Typography>
        <RecordedSamples slugs={["gpt-reader", "gemini-reader"]} labels={{ "gpt-reader": "ChatGPT Reader", "gemini-reader": "Gemini Reader" }} />
      </Section>
      <Section title="Comparison">
        <Typography component="div">
          <ul>
            <li><strong>Voices in the samples:</strong> ChatGPT Reader offers Breeze, Cove and Ember. Gemini Reader offers English (US), English (UK) and English (Australia).</li>
            <li><strong>Browsers:</strong> Both extensions list Chrome, Firefox and Edge.</li>
            <li><strong>Downloads:</strong> ChatGPT Reader’s extension text says free text-to-speech downloads are limited to around five minutes of audio. For Gemini Reader, check the extension for its current download limits.</li>
            <li><strong>Long passages:</strong> Split a long passage at section headings and listen to the first section before continuing. Provider usage limits can interrupt generation.</li>
            <li><strong>Export:</strong> Saved audio comes from the installed extension. The player on <Link href="/free-text-to-speech">the free text-to-speech page</Link> can generate and download an MP3 with a Microsoft neural voice, which is separate from the ChatGPT and Gemini extension voices.</li>
          </ul>
        </Typography>
        <Typography>
          Try the same paragraph in each extension after installation if you want a direct comparison of your own text. Open <Link href="/gpt-reader">ChatGPT Reader</Link> or <Link href="/gemini-reader">Gemini Reader</Link> for store links.
        </Typography>
      </Section>
    <ReviewSections sections={reviewFor("/chatgpt-vs-gemini-text-to-speech")} />
    </GrowthPage>
  );
}
