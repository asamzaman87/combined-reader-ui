import { pageMetadata } from "@/app/page-metadata";
import ReviewSections from "@/components/review/review-sections";
import { reviewFor } from "@/data/review-content";
import Link from "next/link";
import { Box, Typography } from "@mui/material";
import GrowthPage, { Section } from "@/components/growth/page-shell";
import RecordedSamples from "@/components/growth/recorded-samples";
import CodeExample from "@/components/growth/code-example";

export const metadata = pageMetadata(
  "/claude-vs-chatgpt-read-aloud",
  "Claude vs ChatGPT Read Aloud: Compare AI Voices | AI Readers",
  "Compare recorded Claude Reader and ChatGPT Reader voices, and prepare an explanation that contains code so only the prose is read aloud.",
);

const SOURCE = `A ferry timetable can be stored as a list.

\`\`\`js
const departures = ["17:10", "18:40"];
console.log(departures.at(-1));
\`\`\`

The last departure is at 18:40. Nina missed it and looked for another route home.`;

export default function ClaudeVsChatGptPage() {
  return (
    <GrowthPage
      title="Claude vs ChatGPT read aloud"
      intro="Compare recorded samples from Claude Reader and ChatGPT Reader, and see how to leave a code block out of an explanation before listening."
      links={[
        { href: "/claude-reader", label: "Claude Reader extension" },
        { href: "/gpt-reader", label: "ChatGPT Reader extension" },
        { href: "/compare-voices", label: "Compare recorded voices" },
        { href: "/chatgpt-vs-gemini-text-to-speech", label: "ChatGPT vs Gemini text to speech" },
        { href: "https://www.gpt-reader.com/read-chatgpt-aloud", label: "Read ChatGPT aloud on GPT Reader" },
      ]}
    >
      <Section title="Recorded samples">
        <Typography>
          Checked on December 20, 2026: Claude Reader’s Buttery, Airy and Mellow samples are MP3 files of about 2.6 to 3.1 seconds. ChatGPT Reader’s Breeze, Cove and Ember samples are M4A files of about 5.2 to 6.3 seconds. The clips differ in length, so compare voice character rather than treating them as identical scripts.
        </Typography>
        <RecordedSamples slugs={["claude-reader", "gpt-reader"]} labels={{ "claude-reader": "Claude Reader", "gpt-reader": "ChatGPT Reader" }} />
      </Section>
      <Section title="An explanation with code">
        <Typography>Original example:</Typography>
        <Box component="pre" sx={{ whiteSpace: "pre-wrap", p: 2, bgcolor: "action.hover", borderRadius: 1, overflowX: "auto", m: 0 }}>{SOURCE}</Box>
        <CodeExample source={SOURCE} />
      </Section>
      <Section title="Accounts, limits and failures">
        <Typography>ChatGPT Reader runs on ChatGPT and can ask you to sign in. ChatGPT usage limits can pause generation; the help guidance suggests waiting and trying again.</Typography>
        <Typography>The extension text for both ChatGPT Reader and Claude Reader says free text-to-speech downloads are limited to around five minutes. Paid plans support longer downloads.</Typography>
        <Typography>If playback stops, refresh the provider page, check that you are signed in, and retry a shorter passage. Use <Link href="/free-text-to-speech">browser speech</Link> if you need to listen while the provider is unavailable.</Typography>
      </Section>
    <ReviewSections sections={reviewFor("/claude-vs-chatgpt-read-aloud")} />
    </GrowthPage>
  );
}
