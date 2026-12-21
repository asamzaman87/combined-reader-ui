import { pageMetadata } from "@/app/page-metadata";
import ReviewSections from "@/components/review/review-sections";
import { reviewFor } from "@/data/review-content";
import Link from "next/link";
import { Typography } from "@mui/material";
import GrowthPage, { Section } from "@/components/growth/page-shell";
import VoiceComparison from "@/components/free-tts/voice-comparison";
import SelectedLibraryVoices from "@/components/review/selected-library-voices";

export const metadata = pageMetadata(
  "/compare-voices",
  "AI Voice Reader: Compare Free Text to Speech Voices | AI Readers",
  "Compare recorded voices from nine AI reader extensions. Choose two readers, hear their samples and open the matching Chrome, Firefox or Edge listing.",
);

export default function CompareVoicesPage() {
  return (
    <GrowthPage
      title="Compare AI voice reader samples"
      intro="Listen to recorded samples from two reader extensions side by side, then install the reader whose voices you want for your own text."
      links={[
        { href: "/free-text-to-speech", label: "Free text to speech with your own text" },
        { href: "/chatgpt-vs-gemini-text-to-speech", label: "ChatGPT vs Gemini text to speech" },
        { href: "/claude-vs-chatgpt-read-aloud", label: "Claude vs ChatGPT read aloud" },
        { href: "/voice-dialogue", label: "Two-voice dialogue preview" },
        { href: "/text-to-audiobook", label: "Text to audiobook" },
        { href: "/naturalreader-alternative", label: "NaturalReader alternative" },
        { href: "/speechify-alternative", label: "Speechify alternative" },
      ]}
    >
      <SelectedLibraryVoices />
      <VoiceComparison shareable />
      <Section title="How to compare the voices">
        <Typography>Play one sample from each reader. Use the same listening volume and listen for pronunciation of names, pauses and pace.</Typography>
        <Typography>The recordings are short fixed clips published with each extension preview. They are not generated from text entered on this page, and the clips do not all use the same wording.</Typography>
        <Typography>Changing the pair updates the address with the two reader names, so you can share that selection. Search engines are directed to this page without those selection parameters.</Typography>
        <Typography>To hear your own passage, use <Link href="/free-text-to-speech">browser speech</Link>. Device voices run locally, while voices marked Online may send text to a speech service.</Typography>
      </Section>
    <ReviewSections sections={reviewFor("/compare-voices")} />
    </GrowthPage>
  );
}
