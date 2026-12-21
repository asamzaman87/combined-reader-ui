import ArticleView, { articleMetadata } from "@/components/articles/article-view";

export const metadata = articleMetadata("listen-and-read-with-dyslexia");

export default function Page() {
  return <ArticleView slug="listen-and-read-with-dyslexia" />;
}
