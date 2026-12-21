import ArticleView, { articleMetadata } from "@/components/articles/article-view";

export const metadata = articleMetadata("spanish-accents-for-listening");

export default function Page() {
  return <ArticleView slug="spanish-accents-for-listening" />;
}
