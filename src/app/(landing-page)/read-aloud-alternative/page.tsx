import GapPageView, { gapMetadata } from "@/components/gap/gap-page";

export const metadata = gapMetadata("/read-aloud-alternative");

export default function Page() {
  return <GapPageView path="/read-aloud-alternative" />;
}
