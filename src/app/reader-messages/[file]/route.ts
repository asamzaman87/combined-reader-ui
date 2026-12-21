import { DICTIONARIES } from "@/lib/i18n/dictionary-index";

export const dynamicParams = false;
export function generateStaticParams() {
  return Object.keys(DICTIONARIES).map(locale => ({file: locale + ".js"}));
}

export function GET(_request: Request, {params}: {params: {file: string}}) {
  const locale = params.file.replace(/\.js$/, "");
  if (!Object.prototype.hasOwnProperty.call(DICTIONARIES, locale)) return new Response(null, {status: 404});
  return new Response("window.__READER_I18N__=" + JSON.stringify({locale, dictionary: DICTIONARIES[locale]}) + ";", {
    headers: {"Content-Type": "application/javascript; charset=utf-8", "Cache-Control": "public, max-age=3600, must-revalidate"}
  });
}
