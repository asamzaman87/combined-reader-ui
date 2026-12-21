import Link from "next/link";
import { Box, Container, Stack, Typography } from "@mui/material";
import LandingTopBar from "@/app/(landing-page)/_components/landing-top-bar";
const SITE = "https://www.ai-readers.com";

export type Crumb = { href: string; label: string };

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <Box component="nav" aria-label="Breadcrumb">
      <Stack component="ol" direction="row" spacing={1} useFlexGap flexWrap="wrap" sx={{ listStyle: "none", p: 0, m: 0 }}>
        {items.map((item, index) => (
          <Stack component="li" direction="row" spacing={1} key={item.href}>
            {index > 0 && <span aria-hidden="true">/</span>}
            {index === items.length - 1 ? (
              <Typography variant="body2" aria-current="page" color="text.secondary">{item.label}</Typography>
            ) : (
              <Typography variant="body2"><Link href={item.href}>{item.label}</Link></Typography>
            )}
          </Stack>
        ))}
      </Stack>
    </Box>
  );
}

export function breadcrumbJsonLd(items: Crumb[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.label,
      item: `${SITE}${item.href === "/" ? "/" : item.href}`,
    })),
  };
}

export function faqJsonLd(faqs: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };
}

export function JsonLd({ data }: { data: object | object[] }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

export default function ExpansionPage({
  title,
  intro,
  crumbs,
  children,
  links = [],
  faqs = [],
  wide = false,
}: {
  title: string;
  intro: React.ReactNode;
  crumbs: Crumb[];
  children: React.ReactNode;
  links?: Crumb[];
  faqs?: { question: string; answer: string }[];
  wide?: boolean;
}) {
  const trail = [{ href: "/", label: "AI Readers" }, ...crumbs];
  return (
    <Box>
      <LandingTopBar />
      <Container maxWidth={wide ? "lg" : "md"} sx={{ py: { xs: 3, sm: 5 } }}>
        <Stack spacing={3}>
          <Breadcrumbs items={trail} />
          <Box>
            <Typography component="h1" variant="h3" gutterBottom sx={{ fontSize: { xs: "1.9rem", sm: "2.5rem" }, overflowWrap: "anywhere" }}>{title}</Typography>
            <Typography variant="body1" color="text.secondary" component="div">{intro}</Typography>
          </Box>
          {children}
          {faqs.length > 0 && (
            <Box component="section">
              <Typography component="h2" variant="h5" gutterBottom>Questions</Typography>
              <Stack spacing={1}>
                {faqs.map((faq) => (
                  <Box component="details" key={faq.question} sx={{ border: 1, borderColor: "divider", borderRadius: 1, p: 1.5 }}>
                    <Typography component="summary" variant="subtitle1" sx={{ cursor: "pointer" }}>{faq.question}</Typography>
                    <Typography sx={{ mt: 1 }}>{faq.answer}</Typography>
                  </Box>
                ))}
              </Stack>
            </Box>
          )}
          {links.length > 0 && (
            <Box component="nav" aria-label="Related pages">
              <Typography component="h2" variant="h6" gutterBottom>Related pages</Typography>
              <Stack component="ul" spacing={0.5} sx={{ pl: 3, m: 0 }}>
                {links.map((link) => (
                  <li key={link.href + link.label}>
                    {/^https?:/.test(link.href) ? <a href={link.href}>{link.label}</a> : <Link href={link.href}>{link.label}</Link>}
                  </li>
                ))}
              </Stack>
            </Box>
          )}
        </Stack>
      </Container>
      <JsonLd data={faqs.length ? [breadcrumbJsonLd(trail), faqJsonLd(faqs)] : breadcrumbJsonLd(trail)} />
    </Box>
  );
}

export function Section({ title, children, id }: { title: string; children: React.ReactNode; id?: string }) {
  return (
    <Box component="section" id={id} sx={{ scrollMarginTop: 24 }}>
      <Typography component="h2" variant="h5" gutterBottom>{title}</Typography>
      <Stack spacing={1.5}>{children}</Stack>
    </Box>
  );
}
