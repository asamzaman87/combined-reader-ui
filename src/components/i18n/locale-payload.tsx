import { createHash } from "crypto";
import type { Dictionary } from "@/lib/i18n/translate-core";

const versions = new WeakMap<Dictionary, string>();

// Change the URL whenever the catalog changes so a cached older catalog
// cannot replace the translations that were rendered on the server.
function dictionaryVersion(dictionary: Dictionary) {
  let version = versions.get(dictionary);
  if (!version) {
    version = createHash("sha1").update(JSON.stringify(dictionary)).digest("hex").slice(0, 10);
    versions.set(dictionary, version);
  }
  return version;
}

// Use a cacheable resource before hydration instead of duplicating the entire
// translation catalog in both the HTML and the React server payload.
export default function LocalePayload({ locale, dictionary }: { locale: string; dictionary: Dictionary }) {
  // eslint-disable-next-line @next/next/no-sync-scripts -- must load before React hydrates translated controls
  return <script id="reader-i18n" src={`/reader-messages/${locale}.js?v=${dictionaryVersion(dictionary)}`} />;
}
