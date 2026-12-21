import ArticleView, { articleMetadata } from "@/components/articles/article-view";

export const metadata = articleMetadata("voiceover-script-length");

export default function Page() {
  return <ArticleView slug="voiceover-script-length" />;
}
