"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";


const id = "G-8FB9439N1M";
const domain = "ai-readers.com";
const key = "analytics-choice-v1";


declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

function gtag(...args: unknown[]) {
  // Google expects the arguments object on the queue.
  (window.dataLayer ??= []).push(arguments);
}

let enabled = false;
let lastPage: string | null = null;

function trackPageView() {
  const page = location.pathname;
  if (lastPage === page) return;
  const previous = lastPage;
  lastPage = page;
  // The initial config call sends the first page_view.
  if (previous === null) return;
  window.setTimeout(() => {
    if (!enabled || location.pathname !== page) return;
    gtag("event", "page_view", {
      page_location: location.origin + page,
      page_title: document.title,
      send_to: id,
    });
  }, 50);
}

type ToolEvent =
  | { name: "tool_play_success"; engine?: "device" | "recording" | "server" }
  | { name: "tool_error"; reason: "unsupported" | "playback" | "file" | "sample" | "disabled" | "quota_exhausted" | "provider_failed" }
  | { name: "provider_selected"; provider: string }
  | { name: "preset_selected"; preset: string }
  | { name: "audio_source"; source: "sample" | "generation" }
  | { name: "export_success"; format: "mp3" | "txt" | "docx" | "csv" | "wav" }
  | { name: "extension_destination"; destination: string };

const SAFE_VALUE = /^[a-z0-9][a-z0-9_.:-]{0,79}$/i;

export function trackTool(event: ToolEvent) {
  if (!enabled) return;
  const { name, ...details } = event;
  const safe: Record<string, string> = {};
  for (const [key, value] of Object.entries(details)) {
    if (typeof value === "string" && SAFE_VALUE.test(value)) safe[key] = value;
  }
  gtag("event", name, { ...safe, source_path: location.pathname });
}

function campaignFields() {
  const params = new URLSearchParams(location.search);
  const fields: Record<string, string> = {};
  for (const [key, field] of Object.entries({
    utm_source: "campaign_source",
    utm_medium: "campaign_medium",
    utm_campaign: "campaign_name",
  })) {
    const value = params.get(key);
    if (value && /^[a-z0-9_-]{1,64}$/i.test(value)) fields[field] = value;
  }
  return fields;
}


let lastSentPageView: string | null = null;
const campaignKeys = ["utm_source", "utm_medium", "utm_campaign"];

function isCollectUrl(url: string) {
  try {
    const parsed = new URL(url, location.href);
    return /(^|\.)google-analytics\.com$|(^|\.)analytics\.google\.com$/.test(parsed.hostname)
      && parsed.pathname.includes("/collect");
  } catch {
    return false;
  }
}

/** Keep the path and validated campaign fields; drop every other query value and the fragment. */
function cleanLocation(value: string) {
  try {
    const parsed = new URL(value);
    const kept = new URLSearchParams();
    for (const key of campaignKeys) {
      const item = parsed.searchParams.get(key);
      if (item && /^[a-z0-9_-]{1,64}$/i.test(item)) kept.set(key, item);
    }
    const query = kept.toString();
    return parsed.origin + parsed.pathname + (query ? "?" + query : "");
  } catch {
    return value.split(/[?#]/)[0];
  }
}

function cleanParams(params: URLSearchParams) {
  for (const key of ["dl", "dr"]) {
    const value = params.get(key);
    if (value) params.set(key, cleanLocation(value));
  }
}

/** Automatic download measurement includes the downloaded file name and link text. */
function isFileDownload(params: URLSearchParams, shared?: URLSearchParams) {
  return (params.get("en") || shared?.get("en")) === "file_download";
}

function duplicatePageView(params: URLSearchParams, shared?: URLSearchParams) {
  const name = params.get("en") || shared?.get("en");
  if (name !== "page_view") return false;
  const page = (params.get("dl") || shared?.get("dl") || "").split(/[?#]/)[0];
  // One page_view per visit to a path. A later return to the same path follows another path first.
  if (lastSentPageView === page) return true;
  lastSentPageView = page;
  return false;
}

function cleanCollect(url: string, body?: string | null) {
  const parsed = new URL(url, location.href);
  cleanParams(parsed.searchParams);
  let duplicate = false;
  let nextBody = body;
  if (typeof body === "string" && body.trim()) {
    const lines = body.split(/\r?\n/).filter((line) => line.trim());
    const kept: string[] = [];
    for (const line of lines) {
      const params = new URLSearchParams(line);
      cleanParams(params);
      if (isFileDownload(params, parsed.searchParams)) continue;
      if (duplicatePageView(params, parsed.searchParams)) continue;
      kept.push(params.toString());
    }
    if (!kept.length) duplicate = true;
    nextBody = kept.join("\r\n");
  } else {
    duplicate = duplicatePageView(parsed.searchParams) || isFileDownload(parsed.searchParams);
  }
  return { url: parsed.toString(), body: nextBody, duplicate };
}

async function bodyText(body: BodyInit | null | undefined) {
  if (body == null) return null;
  if (typeof body === "string") return body;
  if (body instanceof URLSearchParams) return body.toString();
  if (body instanceof Blob) return body.text();
  return null;
}

let privacyHooksInstalled = false;

/** Remove unapproved query data from analytics hits and send one page_view per navigation. */
function installPrivacyHooks() {
  if (privacyHooksInstalled) return;
  privacyHooksInstalled = true;

  const beacon = navigator.sendBeacon?.bind(navigator);
  if (beacon) {
    navigator.sendBeacon = (url, data) => {
      const target = String(url);
      if (!isCollectUrl(target)) return beacon(url, data);
      if (data instanceof Blob) {
        data.text().then((text) => {
          const cleaned = cleanCollect(target, text);
          if (!cleaned.duplicate) beacon(cleaned.url, cleaned.body ?? undefined);
        });
        return true;
      }
      const text = data == null ? null : data instanceof URLSearchParams ? data.toString() : typeof data === "string" ? data : null;
      const cleaned = cleanCollect(target, text);
      if (cleaned.duplicate) return true;
      return beacon(cleaned.url, cleaned.body ?? undefined);
    };
  }

  const originalFetch = window.fetch.bind(window);
  window.fetch = async (input, init) => {
    const target = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    if (!isCollectUrl(target)) return originalFetch(input, init);
    const source = init?.body ?? (input instanceof Request && input.method !== "GET" ? await input.clone().text() : null);
    const cleaned = cleanCollect(target, await bodyText(source));
    if (cleaned.duplicate) return new Response(null, { status: 204 });
    const nextInit: RequestInit = { ...init };
    if (cleaned.body != null && (init?.method || (input instanceof Request ? input.method : "GET")).toUpperCase() !== "GET") {
      nextInit.body = cleaned.body;
    }
    if (input instanceof Request) return originalFetch(new Request(cleaned.url, input), nextInit);
    return originalFetch(cleaned.url, nextInit);
  };

  const open = XMLHttpRequest.prototype.open;
  const send = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.open = function (method: string, url: string | URL, ...rest: unknown[]) {
    Reflect.set(this, "__analyticsUrl", String(url));
    return (open as (...args: unknown[]) => void).call(this, method, url, ...rest);
  };
  XMLHttpRequest.prototype.send = function (body?: Document | XMLHttpRequestBodyInit | null) {
    const target = String(Reflect.get(this, "__analyticsUrl") || "");
    if (!isCollectUrl(target)) return send.call(this, body);
    const text = typeof body === "string" ? body : body instanceof URLSearchParams ? body.toString() : null;
    const cleaned = cleanCollect(target, text);
    if (cleaned.duplicate) {
      this.abort();
      return;
    }
    (open as (...args: unknown[]) => void).call(this, "POST", cleaned.url, true);
    return send.call(this, cleaned.body ?? body);
  };
}

function startAnalytics() {
  if (document.getElementById(id)) return;
  installPrivacyHooks();
  gtag("consent", "default", {
    analytics_storage: "denied",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
  gtag("js", new Date());
  gtag("config", id, {
    ...campaignFields(),
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    page_location: location.origin + location.pathname,
    page_referrer: document.referrer.split(/[?#]/)[0],
  });
  const script = document.createElement("script");
  script.id = id;
  script.async = true;
  script.src = "https://www.googletagmanager.com/gtag/js?id=" + id;
  document.head.appendChild(script);
}

function trackStore(event: MouseEvent) {
  if (!(event.target instanceof Element)) return;
  const link = event.target.closest("a[href]");
  if (!(link instanceof HTMLAnchorElement)) return;
  const store = link.hostname;
  const match = store === "addons.mozilla.org"
    ? link.pathname.match(/^\/(?:[\w-]+\/)?firefox\/addon\/([\w-]+)\/?$/)
    : ["chromewebstore.google.com", "microsoftedge.microsoft.com"].includes(store)
      ? link.pathname.match(/\/detail\/(?:[^/]+\/)?([a-p]{32})\/?$/)
      : null;
  if (!match || link.protocol !== "https:") return;
  if (!enabled) return;
  gtag("event", "store_click", {
    store,
    listing: match[1],
    source_path: location.pathname,
    extension_destination: match[1],
  });
}

export default function Analytics() {
  const path = usePathname();
  useEffect(() => {
    if (![domain, "www." + domain].includes(location.hostname)) return;
    // Retain earlier refusals. Never upgrade a visitor to cookie-based measurement.
    if (privacySignal() || optedOut()) return;
    const sensitive = /^\/(?:(?:ar|de|es|fr|hi|id|it|ja|ko|nl|pt-br|ru|th|tr|vi|zh-cn|zh-tw)\/)?(appsumo|uninstall|uninstall-feedback|contact|feedback)(\/|$)/.test(path);
    Reflect.set(window, "ga-disable-" + id, sensitive);
    if (sensitive) return;
    enabled = true;
    const firstLoad = !document.getElementById(id);
    startAnalytics();
    if (firstLoad) lastPage = location.pathname;
    else trackPageView();
    document.addEventListener("click", trackStore, true);
    return () => {
      enabled = false;
      document.removeEventListener("click", trackStore, true);
    };
  }, [path]);
  return null;
}

function privacySignal() {
  return navigator.doNotTrack === "1" || Reflect.get(navigator, "globalPrivacyControl") === true;
}

function optedOut() {
  try {
    return localStorage.getItem(key) === "no";
  } catch {
    return true;
  }
}

export function AnalyticsPreference() {
  const [off, setOff] = useState<boolean>();
  const [message, setMessage] = useState("");
  useEffect(() => {
    if (privacySignal()) setMessage("Analytics is off because of your browser privacy settings.");
    else setOff(optedOut());
  }, []);

  function toggle() {
    try {
      if (off) localStorage.removeItem(key);
      else localStorage.setItem(key, "no");
    } catch {
      setMessage("This browser is blocking saved preferences. Analytics is off.");
      return;
    }
    if (!off) {
      enabled = false;
      Reflect.set(window, "ga-disable-" + id, true);
      for (const name of ["_ga", "_ga_" + id.slice(2)]) {
        document.cookie = name + "=; Max-Age=0; Path=/; Domain=" + domain;
      }
    }
    location.reload();
  }

  if (message) return <span role="status">{message}</span>;
  if (off === undefined) return null;
  return (
    <button type="button" onClick={toggle} style={{ font: "inherit", color: "inherit", background: "transparent", border: "1px solid currentColor", padding: "8px 14px", borderRadius: 8, cursor: "pointer", marginTop: 10 }}>
      {off ? "Enable cookieless analytics" : "Turn off analytics"}
    </button>
  );
}
