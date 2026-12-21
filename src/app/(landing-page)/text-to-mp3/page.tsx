import { pageMetadata } from "@/app/page-metadata";
import ReviewSections from "@/components/review/review-sections";
import { reviewFor } from "@/data/review-content";
import Link from "next/link";
import { Typography } from "@mui/material";
import GrowthPage, { Section } from "@/components/growth/page-shell";
import FreeTtsWidget from "@/components/free-tts/free-tts-widget";

export const metadata = pageMetadata(
  "/text-to-mp3",
  "Text to MP3 Online: Free Text to Speech Download | AI Readers",
  "Convert text to an MP3 online with a Microsoft neural voice. Generate the audio, listen and download the MP3 file.",
);

export default function TextToMp3Page() {
  return (
    <GrowthPage
      title="Text to MP3 online"
      intro="Paste up to 5,000 characters, choose a Microsoft neural voice, and generate an MP3 that you can play and download. Selecting “Generate and play” sends the text to Microsoft’s speech service."
      links={[
        { href: "/free-text-to-speech", label: "Free text to speech" },
        { href: "/voice-dialogue", label: "Two-voice dialogue with MP3 download" },
        { href: "/text-to-audiobook", label: "Text to audiobook" },
        { href: "/gpt-reader", label: "ChatGPT Reader extension" },
        { href: "/clipchamp-reader", label: "Clipchamp Reader extension" },
      ]}
    >
      <FreeTtsWidget variant="compact" />
      <Section title="How to download text as an MP3">
        <Typography component="ol" sx={{ pl: 3 }}>
          <li>Paste your text, or open a .txt file.</li>
          <li>Keep “Microsoft neural voice” selected and choose a voice, such as Ava, Andrew, Emma or Sonia. Voices for other languages are listed in the language directory below.</li>
          <li>Select “Generate and play”. The page shows the file size when the MP3 is ready.</li>
          <li>Use the position and speed controls to check the audio, then select “Download MP3”.</li>
        </Typography>
        <Typography>
          The downloaded file is named speech.mp3 and uses the audio/mpeg format. It plays in standard audio players and can be kept for offline listening. Speed changes in the player affect playback in this browser; the downloaded file keeps its original speaking speed.
        </Typography>
      </Section>
      <Section title="Example">
        <Typography>
          “The last ferry left the island at dusk. As the lighthouse blinked twice, Nina unfolded the map and found a second route home.”
        </Typography>
        <Typography>
          This original passage is loaded in the tool above. Generate it with Ava to hear and download the example.
        </Typography>
      </Section>
      <Section title="Limits and privacy">
        <Typography>
          Each request accepts up to 5,000 characters. Server voice requests are limited to protect availability. If the limit is reached or the service is unavailable, choose “Browser voice” to listen with a voice on your device or an online system voice. Browser voice playback does not create an MP3 file.
        </Typography>
        <Typography>
          PDF and EPUB files can be opened locally with the <Link href="/pdf-reader-aloud">PDF reader</Link> and <Link href="/epub-reader-aloud">EPUB reader</Link>. Only the text you choose to generate is sent for server speech. Microsoft neural voices on this page are separate from ChatGPT voices and from the recorded extension samples.
        </Typography>
        <Typography>
          For audio saved inside ChatGPT, see <Link href="https://www.gpt-reader.com/download-chatgpt-audio">how to download ChatGPT audio</Link>.
        </Typography>
      </Section>
    <ReviewSections sections={reviewFor("/text-to-mp3")} />
    </GrowthPage>
  );
}
