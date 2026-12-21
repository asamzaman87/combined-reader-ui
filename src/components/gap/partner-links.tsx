"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { stripLocale } from "@/lib/i18n/locales";
import { Box, Container, Stack, Typography } from "@mui/material";

const PARTNER_LINKS: Record<string, { href: string; label: string }[]> = {
  "/text-to-mp3": [
    { href: "/blog/how-to-convert-text-to-speech", label: "How to convert text to speech" },
    { href: "/ttsmaker-alternative", label: "TTSMaker alternative" },
  ],
  "/epub-reader-aloud": [{ href: "/blog/text-to-speech-for-students", label: "Text to speech for students" }],
  "/gemini-reader": [{ href: "/chatgpt-vs-gemini-text-to-speech", label: "ChatGPT vs Gemini text to speech" }],
  "/claude-reader": [{ href: "/claude-vs-chatgpt-read-aloud", label: "Claude vs ChatGPT read aloud" }],
  "/voice-over-generator": [{ href: "/elevenlabs-alternative", label: "ElevenLabs alternative" }],
  "/free-text-to-speech": [
    { href: "/help", label: "AI Readers help" },
    { href: "/help/text-to-speech-not-working", label: "Text to speech not working" },
    { href: "/speechify-alternative", label: "Speechify alternative" },
  ],
  "/languages": [{ href: "/luvvoice-alternative", label: "Luvvoice alternative for multilingual text to speech" }],
  "/youtube-voice-over": [{ href: "/murf-alternative", label: "Murf alternative" }],
  "/google-reader": [{ href: "/read-webpages-aloud", label: "Read web pages aloud" }],
  "/text-to-audiobook": [{ href: "/ttsreader-alternative", label: "TTSReader alternative" }],
  "/pdf-reader-aloud": [{ href: "/alternatives", label: "Text to speech alternatives" }],
  "/naturalreader-alternative": [
    { href: "/alternatives", label: "Text to speech alternatives" },
    { href: "https://www.gpt-reader.com/chatgpt-naturalreader-alternative", label: "NaturalReader alternative for ChatGPT documents" },
  ],
  "/speechify-alternative": [
    { href: "/alternatives", label: "Text to speech alternatives" },
    { href: "https://www.gpt-reader.com/chatgpt-speechify-alternative", label: "Speechify alternative for ChatGPT answers" },
  ],
};

export default function PartnerLinks() {
  const rawPath = usePathname() || "/";
  const visiblePath = rawPath === "/localized" || rawPath.startsWith("/localized/") ? rawPath.slice("/localized".length) || "/" : rawPath;
  const pathname = stripLocale(visiblePath).replace(/\/$/, "") || "/";
  const links = PARTNER_LINKS[pathname];
  if (!links) return null;
  return (
    <Box component="nav" aria-label="More guides" sx={{ borderTop: 1, borderColor: "divider" }}>
      <Container maxWidth="md" sx={{ py: 3 }}>
        <Typography component="h2" variant="h6" gutterBottom>More guides</Typography>
        <Stack component="ul" spacing={0.5} sx={{ pl: 3, m: 0 }}>
          {links.map((link) => (
            <li key={link.href}>
              {/^https?:/.test(link.href) ? <a href={link.href}>{link.label}</a> : <Link href={link.href}>{link.label}</Link>}
            </li>
          ))}
        </Stack>
      </Container>
    </Box>
  );
}
