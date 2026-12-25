import { pageMetadata } from "@/app/page-metadata";
import type { Metadata } from "next";
import UninstallForm from "./uninstall-form";

export const metadata: Metadata = {
  ...pageMetadata("/uninstall",
    "Uninstall feedback — AI Readers",
    "Tell us why you uninstalled an AI Readers extension, reinstall it if that was accidental, or try Clipchamp Reader and Google Reader.",
  ),
  robots: {
    index: false,
    follow: true,
  },
};

export default function UninstallPage() {
  return <UninstallForm />;
}
