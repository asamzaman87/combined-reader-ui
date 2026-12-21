import ArticleView, { articleMetadata } from "@/components/articles/article-view";

export const metadata = articleMetadata("two-voice-language-lessons");

export default function Page() {
  return <ArticleView slug="two-voice-language-lessons" />;
}
