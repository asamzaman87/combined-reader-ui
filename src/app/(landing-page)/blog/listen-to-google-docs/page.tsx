import ArticleView, { articleMetadata } from "@/components/articles/article-view";

export const metadata = articleMetadata("listen-to-google-docs");

export default function Page() {
  return <ArticleView slug="listen-to-google-docs" />;
}
