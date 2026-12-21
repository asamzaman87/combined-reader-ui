import GapPageView, { gapMetadata } from "@/components/gap/gap-page";

export const metadata = gapMetadata("/alternatives");

export default function Page() {
  return <GapPageView path="/alternatives" />;
}
