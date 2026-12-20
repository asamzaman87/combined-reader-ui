import Analytics from "./analytics";
import { ThemeContextProvider } from "@/components/context/theme-context";
import { Inter } from "next/font/google";
import "./globals.css";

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
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning className={inter.className}>
        <ThemeContextProvider>{children}</ThemeContextProvider>
        <Analytics />
      </body>
    </html>
  );
}
