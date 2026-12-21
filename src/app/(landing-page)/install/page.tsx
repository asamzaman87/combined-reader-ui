import GapPageView, { gapMetadata } from "@/components/gap/gap-page";

export const metadata = gapMetadata("/install");

export default function Page() {
  return <GapPageView path="/install" />;
}
