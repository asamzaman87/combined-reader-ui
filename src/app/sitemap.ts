import { localizedSitemap } from "@/lib/i18n/sitemap-locales";
import articles from "@/data/articles.json";
import type { MetadataRoute } from "next";
import { EXTENSIONS } from "@/data/extensions";
import { SEO_FUNNEL_PAGES } from "@/data/seo-funnel-pages";
import { AI_LANGUAGES as languages } from "@/data/expansion/all-languages";
import voices from "@/data/expansion/ai-voices.json";
import gapPages from "@/data/gap/pages.json";

const SITE_URL = "https://www.ai-readers.com";

function englishSitemap(): MetadataRoute.Sitemap {
  const extensionPages = EXTENSIONS.map((ext) => ({
    url: `${SITE_URL}/${ext.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  const funnelPages = SEO_FUNNEL_PAGES.map((page) => ({
    url: `${SITE_URL}/${page.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.85,
  }));

  return [
    {
      url: `${SITE_URL}/`,
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${SITE_URL}/free-text-to-speech`,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${SITE_URL}/terms-of-use`,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/privacy-policy`,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    ...extensionPages,
    ...funnelPages,
    ...[
      "/compare-voices",
      "/chatgpt-vs-gemini-text-to-speech",
      "/pdf-reader-aloud",
      "/text-to-mp3",
      "/text-to-audiobook",
      "/epub-reader-aloud",
      "/claude-vs-chatgpt-read-aloud",
      "/naturalreader-alternative",
      "/speechify-alternative",
      "/voice-dialogue",
      "/languages",
      "/voices",
      "/voice-over-generator",
      "/voicemail-greeting-generator",
      "/word-reader-aloud",
      "/youtube-voice-over",
      ...languages.map((language) => `/language/${language.slug}`),
      ...voices.map((voice) => `/voices/${voice.slug}`),
      ...gapPages.map((page) => page.path),
      ...articles.map((article) => article.path),
    ].map((route) => ({
      url: `${SITE_URL}${route}`,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}

export default function sitemap(): MetadataRoute.Sitemap {
  return localizedSitemap(englishSitemap());
}
