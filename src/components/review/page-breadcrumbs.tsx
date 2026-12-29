"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Box, Container } from "@mui/material";
import { stripLocale } from "@/lib/i18n/locales";

const SITE = "https://www.ai-readers.com";

const LABELS: Record<string, string> = {
  "/chatgpt-text-to-speech": "ChatGPT text to speech guide",
  "/chatgpt-vs-gemini-text-to-speech": "ChatGPT vs Gemini text to speech",
  "/claude-reader": "Claude Reader read aloud",
  "/claude-text-to-speech": "Claude text to speech guide",
  "/claude-vs-chatgpt-read-aloud": "Claude vs ChatGPT read aloud",
  "/clipchamp-reader": "Clipchamp Reader",
  "/clipchamp-text-to-speech": "Clipchamp text to speech guide",
  "/compare-voices": "Compare AI voice reader samples",
  "/epub-reader-aloud": "Listen to an EPUB online",
  "/free-text-to-speech": "Free AI Text to Speech Online",
  "/gemini-reader": "Gemini Reader text to speech",
  "/gemini-text-to-speech": "Gemini text to speech guide",
  "/google-reader": "Google Reader voice extension",
  "/google-text-to-speech": "Google text to speech guide",
  "/gpt-reader": "ChatGPT Reader",
  "/grok-reader": "Grok Reader",
  "/grok-text-to-speech": "Grok text to speech guide",
  "/mistral-reader": "Mistral Reader",
  "/mistral-text-to-speech": "Mistral text to speech guide",
  "/naturalreader-alternative": "A free NaturalReader alternative for reading aloud",
  "/pdf-reader-aloud": "Listen to a PDF aloud online",
  "/pi-reader": "Pi Reader",
  "/pi-text-to-speech": "Pi text to speech guide",
  "/privacy-policy": "Privacy Policy",
  "/qwen-reader": "Qwen Reader",
  "/qwen-text-to-speech": "Qwen text to speech guide",
  "/speechify-alternative": "A free Speechify alternative for listening in the browser",
  "/terms-of-use": "Terms of Use",
  "/text-to-audiobook": "Turn chapters into a free audiobook preview",
  "/text-to-mp3": "Text to MP3 online",
  "/voice-dialogue": "Two-voice text to speech dialogue"
};

const PARENTS: Record<string, { href: string; label: string }> = {
  "/blog/": { href: "/blog", label: "Blog" },
  "/help/": { href: "/help", label: "Help" },
};

export default function PageBreadcrumbs({ path, label, schemaOnly = false }: { path?: string; label?: string; schemaOnly?: boolean }) {
  const current = usePathname() || "/";
  // Server rendering of a rewritten locale route can report the internal path.
  const visible = current.startsWith("/localized/") ? current.slice("/localized".length) : current;
  const pathname = (path || stripLocale(visible)).replace(/\/$/, "") || "/";
  const name = label || LABELS[pathname];
  if (!name || pathname === "/") return null;
  const items = [{ href: "/", label: "Home" }];
  for (const [prefix, parent] of Object.entries(PARENTS)) {
    if (pathname.startsWith(prefix) && pathname !== parent.href) items.push(parent);
  }
  items.push({ href: pathname, label: name });
  const data = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.label,
      item: SITE + (item.href === "/" ? "/" : item.href),
    })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
      {schemaOnly || (!label && LABELS[pathname] === undefined) ? null : (
        <Box component="nav" aria-label="Breadcrumb" data-page-breadcrumb="" sx={{ fontSize: "0.875rem", py: 1 }}>
          <Container maxWidth="md" component="ol" sx={{ display: "flex", flexWrap: "wrap", gap: 1, listStyle: "none", m: 0, px: { xs: 2, sm: 3 } }}>
            {items.map((item, index) => (
              <Box component="li" key={item.href} sx={{ display: "flex", gap: 1, minWidth: 0, overflowWrap: "anywhere" }}>
                {index > 0 && <span aria-hidden="true">/</span>}
                {index === items.length - 1 ? <span aria-current="page">{item.label}</span> : <Link href={item.href}>{item.label}</Link>}
              </Box>
            ))}
          </Container>
        </Box>
      )}
    </>
  );
}
