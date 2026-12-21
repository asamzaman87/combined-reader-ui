import ArticleView, { articleMetadata } from "@/components/articles/article-view";

export const metadata = articleMetadata("podcast-intro-script");

export default function Page() {
  return <ArticleView slug="podcast-intro-script" />;
}
