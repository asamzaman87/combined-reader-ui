import EditionPage, {editionMeta} from "@/components/intl/edition-page";
import {hasEdition,isEdition} from "@/lib/i18n/coverage";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import LandingPageLayout from "@/app/(landing-page)/layout";
import LocalePayload from "@/components/i18n/locale-payload";
import LegalNotice from "@/components/i18n/legal-notice";
import { resolvePage } from "@/lib/i18n/page-registry";
import { dictionaryForPage } from "@/lib/i18n/page-dictionary";
import { availableLocales, loadDictionary } from "@/lib/i18n/translate-server";
import { translateText, languageAlternates } from "@/lib/i18n/translate-core";
import { configureLocale } from "@/lib/i18n/translate-core";
import { isLocale, isExcludedPath, LEGAL_PATHS, LOCALE_TAGS, OG_LOCALES, localizedPath } from "@/lib/i18n/locales";
import routes from "@/data/i18n/routes.json";
import snapshots from "@/data/i18n/routes.json";

const SITE = "https://www.ai-readers.com";
const paths = routes.map((route) => route.path);

export const dynamic = "force-dynamic";

type Props = {
  params: { locale: string; path?: string[] };
  searchParams?: Record<string, string | string[] | undefined>;
};

function requestedPath(parts?: string[]) {
  if (!parts || !parts.length) return "/";
  return "/" + parts.map((part) => decodeURIComponent(part)).join("/");
}

function prepare(locale: string) {
  if (!isLocale(locale)) return false;
  const dictionary = loadDictionary(locale);
  if (!dictionary || !Object.keys(dictionary.strings || {}).length) return false;
  configureLocale(locale, dictionary, SITE, paths);
  return true;
}

async function sourceMetadata(path: string, params: Record<string, string>, searchParams: Props["searchParams"]) {
  const resolved = resolvePage(path);
  if (!resolved) return {};
  if (resolved.page.generateMetadata) return (await resolved.page.generateMetadata({ params, searchParams })) || {};
  return resolved.page.metadata || {};
}

function snapshotTitle(path: string) {
  return snapshots.find((route) => route.path === path)?.path || path;
}

const BRAND_SUFFIX = / \| ((?:AI Readers|GPT Reader)[^|]*)$/;

/** Translates metadata text and removes placeholder letters that machine translation left after some names ("ReaderQX"). */
function translateMeta(source: string) {
  return translateText(source).replace(/((?:AI Readers|GPT Reader(?: & Transcriber)?))[QX]+(?![A-Za-z])/g, "$1").replace(/\s+/g, " ").trim();
}

/** Restores the " | Brand" ending where machine translation damaged or dropped the separator. */
function translateTitle(source: string) {
  const translated = translateMeta(source);
  const brand = BRAND_SUFFIX.exec(source)?.[1];
  // These symbols only appear where translation replaced the "|" separator.
  const damaged = source.includes(" | ") ? translated.search(/ [β▪⁇Δ] /) : -1;
  if (damaged > 0) {
    return brand ? `${translated.slice(0, damaged)} | ${brand}` : translated.replace(/ [β▪⁇Δ] /g, " | ");
  }
  if (!brand || translated === source || translated.includes(" | ") || !translated.endsWith(brand)) return translated;
  // Skip titles where the only remaining brand name belongs to the sentence itself.
  if (translated.split(brand).length < source.split(brand).length) return translated;
  const name = translated.slice(0, -brand.length).replace(/(?:[\s.,:;/·•▪▸¤®°⁇–-]|\s(?:[βΔγåв]|PP|TM|lo)(?=\s))+$/, "");
  return name ? `${name} | ${brand}` : translated;
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const path = requestedPath(params.path);
  if (!isLocale(params.locale) || !resolvePage(path) || isExcludedPath(path)) return {};
  const locale = params.locale;
  const legal = LEGAL_PATHS.includes(path);
  if (!hasEdition(locale,path)||!prepare(locale)) return { robots: { index: false, follow: false } };
  const resolved = resolvePage(path)!;
  const source = await sourceMetadata(path, resolved.params, searchParams);
  prepare(locale);
  const titleSource = typeof source.title === "string" ? source.title : typeof source.title?.absolute === "string" ? source.title.absolute : typeof source.title?.default === "string" ? source.title.default : snapshotTitle(path);
  const descriptionSource = typeof source.description === "string" ? source.description : "";
  const localized = SITE + localizedPath(locale, path);
  const english = SITE + path;

  if (legal) {
    return {
      title: titleSource,
      description: descriptionSource,
      alternates: { canonical: english },
      robots: { index: false, follow: true },
    };
  }

  const edition = isEdition(locale)?editionMeta(locale,path):null;
  const title = edition?.title || translateTitle(titleSource);
  const description = edition?.description || translateMeta(descriptionSource);
  const images = source.openGraph?.images || ["/images/ai-readers-logo.png"];
  return {
    title,
    description,
    alternates: { canonical: localized },
    openGraph: {
      ...(source.openGraph || {}),
      type: source.openGraph?.type || "website",
      title,
      description,
      url: localized,
      locale: OG_LOCALES[locale],
      alternateLocale: ["en_US", ...availableLocales().filter((item) => item !== locale && hasEdition(item,path)).map((item) => OG_LOCALES[item as keyof typeof OG_LOCALES])],
      images,
    },
    twitter: {
      ...(source.twitter || {}),
      card: source.twitter?.card || "summary",
      title,
      description,
      images: source.twitter?.images || images,
    },
  };
}

export default async function LocalizedPage({ params, searchParams }: Props) {
  const path = requestedPath(params.path);
  if (!isLocale(params.locale) || isExcludedPath(path)) notFound();
  const resolved = resolvePage(path);
  if (!resolved) notFound();
  if (!hasEdition(params.locale,path)||!prepare(params.locale)) notFound();
  const locale = params.locale;
  const dictionary = dictionaryForPage(locale, path);
  if (!dictionary) notFound();

  if(isEdition(locale)) return <><LocalePayload locale={locale} dictionary={dictionary}/><EditionPage locale={locale} path={path}/></>;
  if (LEGAL_PATHS.includes(path)) {
    const source = await sourceMetadata(path, resolved.params, searchParams);
    const title = typeof source.title === "string" ? source.title : path === "/privacy-policy" ? "Privacy Policy" : "Terms of Use";
    return (
      <>
        <LocalePayload locale={locale} dictionary={dictionary} />
        <LandingPageLayout>
          <LegalNotice locale={locale} path={path} title={title} />
        </LandingPageLayout>
      </>
    );
  }

  const Page = resolved.page.default;
  return (
    <>
      <LocalePayload locale={locale} dictionary={dictionary} />
      <LandingPageLayout>
        <Page params={resolved.params} searchParams={searchParams || {}} />
      </LandingPageLayout>
      <script
        dangerouslySetInnerHTML={{
          __html: `document.addEventListener("click",function(event){var link=event.target&&event.target.closest&&event.target.closest("a[href]");if(!link||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||link.target==="_blank"||link.hasAttribute("download"))return;var url=new URL(link.href,location.href);if(url.origin!==location.origin||url.pathname===location.pathname)return;event.preventDefault();location.assign(url.href);});document.documentElement.lang=${JSON.stringify(LOCALE_TAGS[locale])};document.documentElement.dir=${JSON.stringify(locale === "ar" ? "rtl" : "ltr")};`,
        }}
      />
    </>
  );
}
