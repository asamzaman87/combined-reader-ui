import ArticleView, { articleMetadata } from "@/components/articles/article-view";

export const metadata = articleMetadata("natural-vs-expressive-voices");

export default function Page() {
  return <ArticleView slug="natural-vs-expressive-voices" />;
}
