import { pageMetadata } from "@/app/page-metadata";
import type { Metadata } from "next";
import AppsumoRedeemForm from "./redeem-form";

export const metadata: Metadata = {
  robots: { index: false, follow: true },
  ...pageMetadata("/appsumo",
    "Redeem AppSumo code | AI Readers",
    "Sign in and redeem an AppSumo code for lifetime premium on every AI Readers extension.",
  ),
};

export default function AppsumoPage() {
  return <AppsumoRedeemForm />;
}
