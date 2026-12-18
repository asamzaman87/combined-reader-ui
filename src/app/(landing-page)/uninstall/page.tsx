import type { Metadata } from "next";
import UninstallForm from "./uninstall-form";

export const metadata: Metadata = {
  title: "Uninstall feedback — AI Readers",
  description:
    "Tell us why you uninstalled an AI Readers extension, then try our other free AI text-to-speech extensions.",
  alternates: {
    canonical: "https://www.ai-readers.com/uninstall",
  },
  robots: {
    index: false,
    follow: true,
  },
};

export default function UninstallPage() {
  return <UninstallForm />;
}
