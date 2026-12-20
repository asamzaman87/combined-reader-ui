"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import styles from "./analytics.module.css";

const id = "G-8FB9439N1M";
const domain = "ai-readers.com";
const key = "analytics-choice-v1";
type Choice = "yes" | "no" | "ask";

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

function gtag(...args: unknown[]) {
  // Google expects the arguments object on the queue.
  (window.dataLayer ??= []).push(arguments);
}

function startAnalytics() {
  if (document.getElementById(id)) return;
  gtag("consent", "default", {
    analytics_storage: "granted",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
  gtag("js", new Date());
  gtag("config", id, {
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
  if (/\/reviews\/?$/.test(link.pathname)) return;
  const store = link.hostname;
  if (!["chromewebstore.google.com", "addons.mozilla.org", "microsoftedge.microsoft.com"].includes(store)) return;
  const parts = link.pathname.split("/").filter(Boolean);
  gtag("event", "store_click", {
    store,
    listing: parts[parts.length - 1],
    source_path: location.pathname,
  });
}

export default function Analytics() {
  const path = usePathname();
  const [choice, setChoice] = useState<Choice>();
  const [editing, setEditing] = useState(false);
  useEffect(() => {
    if (![domain, "www." + domain].includes(location.hostname)) return;
    try {
      const saved = localStorage.getItem(key);
      setChoice(saved === "yes" || saved === "no" ? saved : "ask");
    } catch {
      setChoice("ask");
    }
  }, []);

  useEffect(() => {
    if (choice !== "yes") return;
    startAnalytics();
    document.addEventListener("click", trackStore, true);
    return () => document.removeEventListener("click", trackStore, true);
  }, [choice]);

  function choose(next: Choice) {
    try {
      localStorage.setItem(key, next);
    } catch {
      // Keep the choice in memory when storage is blocked.
    }
    setChoice(next);
    setEditing(false);
    if (next === "no" && choice === "yes") {
      Reflect.set(window, "ga-disable-" + id, true);
      for (const name of ["_ga", "_ga_" + id.slice(2)]) {
        document.cookie = name + "=; Max-Age=0; Path=/; Domain=" + domain;
      }
      location.reload();
    }
  }

  if (!choice) return null;
  if (choice !== "ask" && !editing) {
    return path === "/privacy-policy" ? (
      <button className={styles.settings} onClick={() => setEditing(true)}>Analytics settings</button>
    ) : null;
  }
  return (
    <aside className={styles.prompt} aria-label="Analytics preferences">
      <p>Allow Google Analytics cookies to measure visits and extension store clicks?
        {" "}<a href="/privacy-policy">Privacy policy</a></p>
      <div>
        <button onClick={() => choose("no")}>Decline</button>
        <button onClick={() => choose("yes")}>Allow</button>
      </div>
    </aside>
  );
}
