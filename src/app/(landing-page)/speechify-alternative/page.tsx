import { pageMetadata } from "@/app/page-metadata";
import ReviewSections from "@/components/review/review-sections";
import { reviewFor } from "@/data/review-content";
import Link from "next/link";
import { Typography } from "@mui/material";
import GrowthPage, { Section } from "@/components/growth/page-shell";
import FreeTtsWidget from "@/components/free-tts/free-tts-widget";

export const metadata = pageMetadata(
  "/speechify-alternative",
  "Free Speechify Alternative Without a Subscription | AI Readers",
  "Listen to an original passage with browser voices, compare Speechify’s published free and premium features, and choose a reader extension for your task.",
);

export default function SpeechifyAlternativePage() {
  return (
    <GrowthPage
      title="A free Speechify alternative for listening in the browser"
      intro="Play the passage below with a browser voice on a computer or phone, then decide whether you need an extension for provider voices, documents or downloads."
      links={[
        { href: "/free-text-to-speech", label: "Free text to speech" },
        { href: "/compare-voices", label: "Compare recorded voices" },
        { href: "/pdf-reader-aloud", label: "PDF reader aloud" },
        { href: "/", label: "All nine reader extensions" },
        { href: "/naturalreader-alternative", label: "NaturalReader alternative" },
      ]}
    >
      <FreeTtsWidget variant="compact" />
      <Section title="Speechify plans published on December 20, 2026">
        <Typography>
          <a href="https://speechify.com/pricing/" rel="noopener noreferrer">Speechify’s pricing page</a> listed a free plan with listening to text, documents and webpages, 10 standard voices, speed up to 1.5x, uploads of up to 5 files, and voice typing. Premium was listed at $29 a month, or $139 a year, with 400+ voices, speed up to 4.5x and unlimited voice typing. Prices can change, so confirm them on Speechify before deciding.
        </Typography>
        <Typography>Speechify also says one premium subscription syncs a library and reading position across its apps and extensions.</Typography>
      </Section>
      <Section title="Repeatable listening check">
        <Typography>The player starts with: “The last ferry left the island at dusk. As the lighthouse blinked twice, Nina unfolded the map and found a second route home.”</Typography>
        <Typography component="div">
          <ol>
            <li>Press Play and listen to both sentences.</li>
            <li>Change the speed to 0.8x and play again.</li>
            <li>On a phone, repeat the same steps and check that the controls remain reachable.</li>
          </ol>
        </Typography>
      </Section>
      <Section title="Choose by task">
        <Typography component="div">
          <ul>
            <li>Quick listening to pasted text: use the player above or <Link href="/free-text-to-speech">free text to speech</Link>.</li>
            <li>PDF text: use <Link href="/pdf-reader-aloud">the PDF reader</Link>.</li>
            <li>ChatGPT voices: use <Link href="/gpt-reader">ChatGPT Reader</Link>.</li>
            <li>Compare provider recordings: use <Link href="/compare-voices">voice comparison</Link>.</li>
          </ul>
        </Typography>
        <Typography>The online player does not sync a library across devices. Its Microsoft neural voice can generate an MP3 that you can download on the <Link href="/text-to-mp3">text to MP3 page</Link>. Extensions have their own free tiers and paid features. If cross-device library sync is important, Speechify’s published subscription includes it.</Typography>
      </Section>
    <ReviewSections sections={reviewFor("/speechify-alternative")} />
    </GrowthPage>
  );
}
