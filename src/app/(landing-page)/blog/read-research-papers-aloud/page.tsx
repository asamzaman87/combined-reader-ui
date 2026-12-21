import ArticleView, { articleMetadata } from "@/components/articles/article-view";

export const metadata = articleMetadata("read-research-papers-aloud");

export default function Page() {
  return <ArticleView slug="read-research-papers-aloud" />;
}
