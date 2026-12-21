import ArticleView, { articleMetadata } from "@/components/articles/article-view";

export const metadata = articleMetadata("numbers-dates-and-currency");

export default function Page() {
  return <ArticleView slug="numbers-dates-and-currency" />;
}
