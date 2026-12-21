import ArticleView, { articleMetadata } from "@/components/articles/article-view";

export const metadata = articleMetadata("proofread-by-listening");

export default function Page() {
  return <ArticleView slug="proofread-by-listening" />;
}
