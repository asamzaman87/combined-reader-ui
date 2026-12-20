import type { Metadata } from "next";

export function pageMetadata(path: string, title: string, description: string): Metadata {
  const url = new URL(path, "https://www.ai-readers.com");
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", title, description, url, images: ["/images/ai-readers-logo.png"] },
    twitter: { card: "summary", title, description, images: ["/images/ai-readers-logo.png"] },
  };
}
