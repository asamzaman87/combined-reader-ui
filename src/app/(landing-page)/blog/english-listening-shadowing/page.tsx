import ArticleView, { articleMetadata } from "@/components/articles/article-view";

export const metadata = articleMetadata("english-listening-shadowing");

export default function Page() {
  return <ArticleView slug="english-listening-shadowing" />;
}
