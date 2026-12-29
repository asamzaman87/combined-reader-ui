import Analytics from "./analytics";
import StopAudioOnNavigation from "./stop-audio-on-navigation";
import { ThemeContextProvider } from "@/components/context/theme-context";
import { Inter } from "next/font/google";
import { headers } from "next/headers";
import LanguageSwitcher from "@/components/i18n/language-switcher-server";
import AlternateLinks from "@/components/i18n/alternate-links";
import { isLocale, LOCALE_TAGS } from "@/lib/i18n/locales";
import "./globals.css";
import "./languages.css";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v14-appRouter";

export const metadata = {
  metadataBase: new URL("https://www.ai-readers.com"),
  title: "AI Readers",
  icons: { icon: "/images/ai-readers-favicon.png", apple: "/apple-icon.png" },
};

const inter = Inter({ subsets: ["latin"] });

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const requested = headers().get("x-reader-locale") || "en";
  const locale = isLocale(requested) ? requested : "en";
  return (
    <html lang={LOCALE_TAGS[locale]} dir={locale === "ar" ? "rtl" : "ltr"} suppressHydrationWarning>
      <head>
        <AlternateLinks />
      </head>
      <body suppressHydrationWarning className={inter.className}>
        <AppRouterCacheProvider>
          <ThemeContextProvider>
          <StopAudioOnNavigation />
          <LanguageSwitcher />
          {children}
          </ThemeContextProvider>
        </AppRouterCacheProvider>
        <Analytics />
      </body>
    </html>
  );
}
