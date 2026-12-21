import ArticleView, { articleMetadata } from "@/components/articles/article-view";

export const metadata = articleMetadata("listen-to-long-text");

export default function Page() {
  return <ArticleView slug="listen-to-long-text" />;
}
