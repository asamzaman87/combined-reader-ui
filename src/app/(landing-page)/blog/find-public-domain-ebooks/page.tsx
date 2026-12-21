import ArticleView, { articleMetadata } from "@/components/articles/article-view";

export const metadata = articleMetadata("find-public-domain-ebooks");

export default function Page() {
  return <ArticleView slug="find-public-domain-ebooks" />;
}
