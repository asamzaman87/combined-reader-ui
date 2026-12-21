import Link from "next/link";
import { Box, Button, Typography } from "@mui/material";
import ExpansionPage, { Section, JsonLd } from "@/components/expansion/expansion-page";
import { pageMetadata } from "@/app/page-metadata";
import articles from "@/data/articles.json";
import ArticleTool from "./article-tools";

export type Article = (typeof articles)[number];

const SITE = "https://www.ai-readers.com";
const BRAND = "AI Readers";

export function findArticle(slug: string) {
  return articles.find((article) => article.slug === slug);
}

export function articleMetadata(slug: string) {
  const article = findArticle(slug);
  if (!article) return {};
  return pageMetadata(article.path, `${article.title} | ${BRAND} Blog`, article.description);
}

export default function ArticleView({ slug }: { slug: string }) {
  const article = findArticle(slug);
  if (!article) return null;
  const url = `${SITE}${article.path}`;
  return (
    <ExpansionPage
      title={article.title}
      intro={article.answer}
      crumbs={[{ href: "/blog", label: "Blog" }, { href: article.path, label: article.title }]}
      links={[
        article.partner,
        { href: "/blog", label: "All articles" },
        ...article.related,
      ]}
    >
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: article.title,
          description: article.description,
          datePublished: article.date,
          dateModified: article.date,
          author: { "@type": "Organization", name: article.author },
          mainEntityOfPage: url,
          inLanguage: "en",
        }}
      />
      <Typography variant="body2" color="text.secondary">
        By {article.author} · Published <time dateTime={article.date}>December 21, 2026</time> · {article.group}
      </Typography>

      <Section title={article.exampleTitle}>
        <Typography sx={{ whiteSpace: "pre-wrap" }}>{article.example}</Typography>
        {article.tool && <ArticleTool kind={article.tool} />}
      </Section>

      <Section title="Steps">
        <Box component="ol" sx={{ m: 0, pl: 3 }}>
          {article.steps.map((step) => <li key={step}>{step}</li>)}
        </Box>
      </Section>

      <Section title="If it does not work as expected">
        <Typography><strong>Problem:</strong> {article.failure}</Typography>
        <Typography>{article.fix}</Typography>
      </Section>

      <Section title="Next step">
        <Button component={Link} href={article.partner.href} variant="contained">{article.partner.label}</Button>
      </Section>

      <Section title="Related reading">
        <Box component="ul" sx={{ m: 0, pl: 3 }}>
          {article.related.map((item) => <li key={item.href}><Link href={item.href}>{item.label}</Link></li>)}
          <li><Link href={`/blog#${article.group.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}>More articles about {article.group.toLowerCase()}</Link></li>
        </Box>
      </Section>
    </ExpansionPage>
  );
}
