import { pageMetadata } from "@/app/page-metadata";
import ExtensionDetail from "../_components/extension-detail";
import FunnelPageView from "../_components/funnel-page-view";
import { EXTENSIONS, getExtensionBySlug } from "@/data/extensions";
import {
  getFunnelBySlug,
  SEO_FUNNEL_PAGES,
} from "@/data/seo-funnel-pages";
import { notFound } from "next/navigation";
import { Container, Stack } from "@mui/material";
import ReviewSections from "@/components/review/review-sections";
import { reviewFor } from "@/data/review-content";

export function generateStaticParams() {
  return [
    ...EXTENSIONS.map((ext) => ({ slug: ext.slug })),
    ...SEO_FUNNEL_PAGES.map((page) => ({ slug: page.slug })),
  ];
}

export function generateMetadata({
  params,
}: {
  params: { slug: string };
}) {
  const extension = getExtensionBySlug(params.slug);
  if (extension) {
    const titles: Record<string, string> = {
      "google-reader": "Google Reader Voice Extension: Google AI Text to Speech | AI Readers",
      "gemini-reader": "Gemini Reader: Gemini Text to Speech Extension | AI Readers",
      "claude-reader": "Claude Reader: Claude Read Aloud Extension | AI Readers",
    };
    const descriptions: Record<string, string> = {
      "google-reader": "Google Reader is a browser extension that reads webpages, PDFs and documents aloud with Google AI voices and Microsoft voices. It is separate from the discontinued Google Reader RSS service.",
      "gemini-reader": "Gemini Reader is a browser extension for listening to webpages, PDFs and documents with Gemini voices and Microsoft voices. Hear recorded samples and install it for Chrome, Firefox or Edge.",
      "claude-reader": "Claude Reader is a browser extension for reading webpages, Claude answers and documents aloud with Claude voices and Microsoft voices. Hear recorded samples and see installation options.",
    };
    return pageMetadata(
      `/${params.slug}`, titles[params.slug] ?? `${extension.name}: Free AI Text to Speech | AI Readers`,
      descriptions[params.slug] ?? extension.shortBlurb,
    );
  }

  const funnel = getFunnelBySlug(params.slug);
  if (funnel) {
    return pageMetadata(
      `/${params.slug}`, `${funnel.h1} | AI Readers`,
      funnel.intro[0],
    );
  }

  return { title: "Not Found | AI Readers" };
}

export default function SlugPage({
  params,
}: {
  params: { slug: string };
}) {
  const extension = getExtensionBySlug(params.slug);
  if (extension) {
    const sections = reviewFor(`/${extension.slug}`);
    return (
      <>
        <ExtensionDetail extension={extension} />
        {sections.length > 0 && (
          <Container maxWidth="md" sx={{ pb: { xs: 6, sm: 10 } }}>
            <Stack spacing={4}>
              <ReviewSections sections={sections} />
            </Stack>
          </Container>
        )}
      </>
    );
  }

  const funnel = getFunnelBySlug(params.slug);
  if (funnel) {
    const faqJsonLd = {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: funnel.faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.answer,
        },
      })),
    };

    return (
      <>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
        <FunnelPageView page={funnel} />
        {reviewFor(`/${funnel.slug}`).length > 0 && (
          <Container maxWidth="md" sx={{ pb: { xs: 6, sm: 10 } }}>
            <Stack spacing={4}>
              <ReviewSections sections={reviewFor(`/${funnel.slug}`)} />
            </Stack>
          </Container>
        )}
      </>
    );
  }

  notFound();
}
