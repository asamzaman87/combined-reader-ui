import ArticleView, { articleMetadata } from "@/components/articles/article-view";

export const metadata = articleMetadata("screen-reader-vs-text-to-speech");

export default function Page() {
  return <ArticleView slug="screen-reader-vs-text-to-speech" />;
}
