import ArticleView, { articleMetadata } from "@/components/articles/article-view";

export const metadata = articleMetadata("edge-read-aloud-vs-extensions");

export default function Page() {
  return <ArticleView slug="edge-read-aloud-vs-extensions" />;
}
