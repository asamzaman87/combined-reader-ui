import GapPageView, { gapMetadata } from "@/components/gap/gap-page";

export const metadata = gapMetadata("/help");

export default function Page() {
  return <GapPageView path="/help" />;
}
