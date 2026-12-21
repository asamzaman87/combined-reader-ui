import ArticleView, { articleMetadata } from "@/components/articles/article-view";

export const metadata = articleMetadata("bilingual-text-to-speech");

export default function Page() {
  return <ArticleView slug="bilingual-text-to-speech" />;
}
