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

export function SiteNavigation() {
  return (
    <Box component="nav" aria-label="Tools, comparisons and guides" sx={{ px: 2, pt: 1 }}>
      <Stack direction="row" spacing={2} useFlexGap flexWrap="wrap" justifyContent="center">
        <Typography variant="body2"><Link href="/free-text-to-speech">Tools</Link></Typography>
        <Typography variant="body2"><Link href="/compare-voices">Compare</Link></Typography>
        <Typography variant="body2"><Link href="/">Extensions</Link></Typography>
        <Typography variant="body2"><Link href="/chatgpt-text-to-speech">Guides</Link></Typography>
        <Typography variant="body2"><Link href="/pdf-reader-aloud">PDF</Link></Typography>
        <Typography variant="body2"><Link href="/epub-reader-aloud">EPUB</Link></Typography>
        <Typography variant="body2"><Link href="/text-to-audiobook">Audiobook</Link></Typography>
        <Typography variant="body2"><Link href="/google-reader">Google Reader</Link></Typography>
        <Typography variant="body2"><Link href="/gemini-reader">Gemini Reader</Link></Typography>
        <Typography variant="body2"><Link href="/claude-reader">Claude Reader</Link></Typography>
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
