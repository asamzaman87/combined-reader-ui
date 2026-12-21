import GapPageView, { gapMetadata } from "@/components/gap/gap-page";

export const metadata = gapMetadata("/blog/how-to-convert-text-to-speech");

export default function Page() {
  return <GapPageView path="/blog/how-to-convert-text-to-speech" />;
}
