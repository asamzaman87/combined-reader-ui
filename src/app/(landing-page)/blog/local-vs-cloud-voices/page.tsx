import ArticleView, { articleMetadata } from "@/components/articles/article-view";

export const metadata = articleMetadata("local-vs-cloud-voices");

export default function Page() {
  return <ArticleView slug="local-vs-cloud-voices" />;
}
