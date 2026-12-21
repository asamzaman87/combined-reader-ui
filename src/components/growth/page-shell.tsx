import PageBreadcrumbs from "@/components/review/page-breadcrumbs";
import Link from "next/link";
import { Box, Container, Stack, Typography } from "@mui/material";
import LandingTopBar from "@/app/(landing-page)/_components/landing-top-bar";

export const GROWTH_LINKS = [
  { href: "/free-text-to-speech", label: "Free text to speech" },
  { href: "/compare-voices", label: "Compare voices" },
  { href: "/pdf-reader-aloud", label: "PDF reader aloud" },
  { href: "/text-to-mp3", label: "Text to MP3" },
  { href: "/epub-reader-aloud", label: "EPUB reader aloud" },
  { href: "/text-to-audiobook", label: "Text to audiobook" },
  { href: "/voice-dialogue", label: "Two-voice dialogue" },
  { href: "/chatgpt-vs-gemini-text-to-speech", label: "ChatGPT vs Gemini" },
  { href: "/claude-vs-chatgpt-read-aloud", label: "Claude vs ChatGPT" },
  { href: "/naturalreader-alternative", label: "NaturalReader alternative" },
  { href: "/speechify-alternative", label: "Speechify alternative" },
];

export const NAV_GROUPS: { label: string; links: { href: string; label: string }[] }[] = [
  {
    label: "Tools",
    links: [
      { href: "/free-text-to-speech", label: "Free text to speech" },
      { href: "/text-to-mp3", label: "Text to MP3" },
      { href: "/pdf-reader-aloud", label: "PDF reader aloud" },
      { href: "/epub-reader-aloud", label: "EPUB reader aloud" },
      { href: "/word-reader-aloud", label: "Word document reader aloud" },
      { href: "/text-to-audiobook", label: "Text to audiobook" },
      { href: "/voice-dialogue", label: "Two-voice dialogue" },
      { href: "/voice-over-generator", label: "Voice over generator" },
      { href: "/voicemail-greeting-generator", label: "Voicemail greeting generator" },
      { href: "/youtube-voice-over", label: "YouTube voice over" },
      { href: "https://www.gpt-reader.com/transcribe-audio-chrome", label: "Transcribe a recording with GPT Reader" },
    ],
  },
  {
    label: "Voices",
    links: [
      { href: "/voices", label: "AI voice library" },
      { href: "/compare-voices", label: "Compare extension voices" },
      { href: "/voices/female", label: "Female voices" },
      { href: "/voices/male", label: "Male voices" },
      { href: "/voices/deep", label: "Deep voices" },
      { href: "/voices/narrator", label: "Narrator voices" },
      { href: "/voices/british", label: "British voices" },
      { href: "/voices/american", label: "American voices" },
    ],
  },
  {
    label: "Languages",
    links: [
      { href: "/languages", label: "All text to speech languages" },
      { href: "/language/english", label: "English" },
      { href: "/language/spanish", label: "Spanish" },
      { href: "/language/french", label: "French" },
      { href: "/language/hindi", label: "Hindi" },
      { href: "/language/arabic", label: "Arabic" },
      { href: "/language/urdu", label: "Urdu" },
    ],
  },
  {
    label: "Extensions",
    links: [
      { href: "/#browse-extensions", label: "All nine reader extensions" },
      { href: "/gpt-reader", label: "ChatGPT Reader" },
      { href: "/google-reader", label: "Google Reader" },
      { href: "/gemini-reader", label: "Gemini Reader" },
      { href: "/claude-reader", label: "Claude Reader" },
      { href: "/grok-reader", label: "Grok Reader" },
    ],
  },
  {
    label: "Guides",
    links: [
      { href: "/chatgpt-text-to-speech", label: "ChatGPT text to speech comparison" },
      { href: "/chatgpt-vs-gemini-text-to-speech", label: "ChatGPT vs Gemini" },
      { href: "/claude-vs-chatgpt-read-aloud", label: "Claude vs ChatGPT" },
      { href: "/naturalreader-alternative", label: "NaturalReader alternative" },
      { href: "/speechify-alternative", label: "Speechify alternative" },
    ],
  },
];

export function SiteNavigation() {
  return (
    <Box component="nav" aria-label="Tools, voices, languages, extensions and guides" sx={{ px: 2, pt: 1 }}>
      <Stack direction="row" spacing={{ xs: 1, sm: 2 }} useFlexGap flexWrap="wrap" justifyContent="center" alignItems="flex-start">
        {NAV_GROUPS.map((group) => (
          <Box
            component="details"
            key={group.label}
            sx={{
              position: "relative",
              "& > summary": { cursor: "pointer", px: 1, py: 0.5, fontSize: "0.875rem", borderRadius: 1 },
              "& > summary:focus-visible": { outline: "2px solid", outlineColor: "primary.main" },
              "&[open] > ul": { display: "block" },
            }}
          >
            <summary>{group.label}</summary>
            <Box
              component="ul"
              sx={{
                position: { xs: "static", sm: "absolute" },
                zIndex: 10,
                bgcolor: "background.paper",
                border: 1,
                borderColor: "divider",
                borderRadius: 1,
                boxShadow: { xs: 0, sm: 2 },
                m: 0,
                py: 1,
                px: 0,
                pl: 3,
                minWidth: 230,
                listStyle: "disc",
                "& li": { py: 0.25, fontSize: "0.875rem" },
              }}
            >
              {group.links.map((link) => (
                <li key={link.href}>
                  {/^https?:/.test(link.href) ? <a href={link.href}>{link.label}</a> : <Link href={link.href}>{link.label}</Link>}
                </li>
              ))}
            </Box>
          </Box>
        ))}
      </Stack>
    </Box>
  );
}

export default function GrowthPage({
  title,
  intro,
  children,
  links = [],
}: {
  title: string;
  intro: string;
  children: React.ReactNode;
  links?: { href: string; label: string }[];
}) {
  return (
    <Box>
      <LandingTopBar />
      <PageBreadcrumbs />
      <Container maxWidth="md" sx={{ py: { xs: 3, sm: 5 } }}>
        <Stack spacing={3}>
          <Box>
            <Typography component="h1" variant="h3" gutterBottom sx={{ fontSize: { xs: "2rem", sm: "2.6rem" } }}>{title}</Typography>
            <Typography variant="body1" color="text.secondary">{intro}</Typography>
          </Box>
          {children}
          {links.length > 0 && (
            <Box component="nav" aria-label="Related pages">
              <Typography component="h2" variant="h6" gutterBottom>Related pages</Typography>
              <Stack component="ul" spacing={0.5} sx={{ pl: 3, m: 0 }}>
                {links.map((link) => (
                  <li key={link.href}><Link href={link.href}>{link.label}</Link></li>
                ))}
              </Stack>
            </Box>
          )}
        </Stack>
      </Container>
    </Box>
  );
}

export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Box component="section">
      <Typography component="h2" variant="h5" gutterBottom>{title}</Typography>
      <Stack spacing={1.5}>{children}</Stack>
    </Box>
  );
}
