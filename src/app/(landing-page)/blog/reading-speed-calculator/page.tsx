import ArticleView, { articleMetadata } from "@/components/articles/article-view";

export const metadata = articleMetadata("reading-speed-calculator");

export default function Page() {
  return <ArticleView slug="reading-speed-calculator" />;
}
