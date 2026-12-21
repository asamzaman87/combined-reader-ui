import ArticleView, { articleMetadata } from "@/components/articles/article-view";

export const metadata = articleMetadata("audiobook-chapter-order");

export default function Page() {
  return <ArticleView slug="audiobook-chapter-order" />;
}
