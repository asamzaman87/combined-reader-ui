import { ThemeProvider } from "@/components/themes/landing-page/theme-provider";
import HashScroll from "@/app/hash-scroll";
import StopAudioOnNavigation from "@/app/stop-audio-on-navigation";
import { SiteNavigation } from "@/components/growth/page-shell";

export default async function LandingPageLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ThemeProvider>
      <HashScroll />
      <StopAudioOnNavigation />
      <SiteNavigation />
      {children}
    </ThemeProvider>
  );
}
