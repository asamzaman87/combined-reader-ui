import type { Dictionary } from "@/lib/i18n/translate-core";

// Use a cacheable resource before hydration instead of duplicating the entire
// translation catalog in both the HTML and the React server payload.
export default function LocalePayload({ locale }: { locale: string; dictionary: Dictionary }) {
  // eslint-disable-next-line @next/next/no-sync-scripts -- must load before React hydrates translated controls
  return <script id="reader-i18n" src={`/reader-messages/${locale}.js`} />;
}
