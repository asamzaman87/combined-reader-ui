import ArticleView, { articleMetadata } from "@/components/articles/article-view";

export const metadata = articleMetadata("chrome-vs-firefox-for-reading");

export default function Page() {
  return <ArticleView slug="chrome-vs-firefox-for-reading" />;
}
