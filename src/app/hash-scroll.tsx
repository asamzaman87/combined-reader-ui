"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/** Scroll to a hash target after client-only content, such as the lazy speech tool, appears. */
export default function HashScroll() {
  const pathname = usePathname();

  useEffect(() => {
    let observer: MutationObserver | null = null;
    let timer = 0;
    let cancelled = false;

    const target = () => {
      const hash = window.location.hash;
      if (hash.length < 2) return null;
      try {
        return document.getElementById(decodeURIComponent(hash.slice(1)));
      } catch {
        return null;
      }
    };

    const reveal = (element: HTMLElement) => {
      element.scrollIntoView({ block: "start" });
      const heading = element.matches("h1,h2,h3") ? element : element.querySelector<HTMLElement>("h1,h2,h3");
      if (heading) {
        if (!heading.hasAttribute("tabindex")) heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
      }
    };

    const apply = () => {
      observer?.disconnect();
      window.clearTimeout(timer);
      if (!window.location.hash || window.location.hash === "#") return;
      const found = target();
      if (found) {
        requestAnimationFrame(() => {
          if (!cancelled) reveal(found);
        });
        return;
      }
      observer = new MutationObserver(() => {
        const element = target();
        if (!element) return;
        observer?.disconnect();
        window.clearTimeout(timer);
        reveal(element);
      });
      observer.observe(document.body, { childList: true, subtree: true });
      timer = window.setTimeout(() => observer?.disconnect(), 10000);
    };

    apply();
    window.addEventListener("hashchange", apply);
    return () => {
      cancelled = true;
      observer?.disconnect();
      window.clearTimeout(timer);
      window.removeEventListener("hashchange", apply);
    };
  }, [pathname]);

  return null;
}
