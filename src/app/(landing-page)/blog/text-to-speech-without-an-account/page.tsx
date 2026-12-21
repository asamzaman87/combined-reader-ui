import ArticleView, { articleMetadata } from "@/components/articles/article-view";

export const metadata = articleMetadata("text-to-speech-without-an-account");

export default function Page() {
  return <ArticleView slug="text-to-speech-without-an-account" />;
}
