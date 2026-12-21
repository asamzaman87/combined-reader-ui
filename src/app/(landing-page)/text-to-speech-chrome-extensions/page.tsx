import GapPageView, { gapMetadata } from "@/components/gap/gap-page";

export const metadata = gapMetadata("/text-to-speech-chrome-extensions");

export default function Page() {
  return <GapPageView path="/text-to-speech-chrome-extensions" />;
}
