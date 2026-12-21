import Link from "next/link";
import { Box, Button, Typography } from "@mui/material";
import ExpansionPage from "@/components/expansion/expansion-page";
import ReviewSections, { type ReviewSection } from "@/components/review/review-sections";
import { pageMetadata } from "@/app/page-metadata";
import pages from "@/data/gap/pages.json";
import GapTool from "./gap-tools";

export type GapPage = {
  path: string;
  title: string;
  description: string;
  h1: string;
  intro: string;
  parent?: { href: string; label: string };
  crumb: string;
  tool?: string;
  action: { href: string; label: string; external?: boolean };
  sections: ReviewSection[];
  faqs: { question: string; answer: string }[];
  links: { href: string; label: string }[];
};

export const GAP_PAGES = pages as GapPage[];

export function findGapPage(path: string) {
  return GAP_PAGES.find((page) => page.path === path);
}

export function gapMetadata(path: string) {
  const page = findGapPage(path);
  if (!page) return {};
  return pageMetadata(path, page.title, page.description);
}

export default function GapPageView({ path }: { path: string }) {
  const page = findGapPage(path);
  if (!page) throw new Error(`Missing page content for ${path}`);
  const crumbs = [
    ...(page.parent ? [page.parent] : []),
    { href: page.path, label: page.crumb },
  ];
  return (
    <ExpansionPage
      title={page.h1}
      intro={page.intro}
      crumbs={crumbs}
      faqs={page.faqs}
      links={page.links}
      wide={page.tool === "extensions"}
    >
      {page.tool && (
        <Box component="section" aria-label="Page tool">
          <GapTool kind={page.tool} />
        </Box>
      )}
      <Box>
        <Typography component="h2" variant="h6" gutterBottom>Next step</Typography>
        {page.action.external || /^https?:/.test(page.action.href) ? (
          <Button component="a" href={page.action.href} variant="contained" rel="noopener noreferrer">{page.action.label}</Button>
        ) : (
          <Button component={Link} href={page.action.href} variant="contained">{page.action.label}</Button>
        )}
      </Box>
      <ReviewSections sections={page.sections} />
    </ExpansionPage>
  );
}
