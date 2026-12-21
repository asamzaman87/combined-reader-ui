import GapPageView, { gapMetadata } from "@/components/gap/gap-page";

export const metadata = gapMetadata("/read-webpages-aloud");

export default function Page() {
  return <GapPageView path="/read-webpages-aloud" />;
}
