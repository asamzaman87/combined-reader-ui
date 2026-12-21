import ArticleView, { articleMetadata } from "@/components/articles/article-view";

export const metadata = articleMetadata("read-aloud-on-mac");

export default function Page() {
  return <ArticleView slug="read-aloud-on-mac" />;
}
