import GapPageView, { gapMetadata } from "@/components/gap/gap-page";

export const metadata = gapMetadata("/blog/how-to-read-pdf-aloud");

export default function Page() {
  return <GapPageView path="/blog/how-to-read-pdf-aloud" />;
}
