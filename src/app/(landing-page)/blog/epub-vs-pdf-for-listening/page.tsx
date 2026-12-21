import ArticleView, { articleMetadata } from "@/components/articles/article-view";

export const metadata = articleMetadata("epub-vs-pdf-for-listening");

export default function Page() {
  return <ArticleView slug="epub-vs-pdf-for-listening" />;
}
