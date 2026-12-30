import { LOCALES, LOCALE_TAGS, isLocale, isExcludedPath, LEGAL_PATHS, localizedPath, type Locale } from "./locales";

export type Dictionary = {
  strings: Record<string, string>;
  templates?: { source: string; target: string }[];
  protected?: string[];
};

type LocaleState = {
  locale: Locale | "en";
  dictionary: Dictionary | null;
  site: string;
  paths: Set<string>;
};

const state: LocaleState = { locale: "en", dictionary: null, site: "", paths: new Set() };
const protectedCache = new WeakMap<Dictionary, Set<string>>();
const templateCache = new WeakMap<Dictionary, { regex: RegExp; target: string; slots: number }[]>();

export function configureLocale(locale: Locale | "en", dictionary: Dictionary | null, site: string, paths: string[]) {
  if (state.locale === locale && state.dictionary === dictionary && state.site === site) return;
  state.locale = locale;
  state.dictionary = locale === "en" ? null : dictionary;
  state.site = site;
  state.paths = new Set(paths);
}

export function currentLocale() {
  return state.locale;
}

export function localeActive() {
  return state.locale !== "en" && Boolean(state.dictionary);
}

function normalize(text: string) {
  return text.replace(/\s+/g, " ").trim();
}

function protectedSet() {
  const dictionary = state.dictionary;
  if (!dictionary) return new Set<string>();
  let set = protectedCache.get(dictionary);
  if (!set) {
    set = new Set((dictionary.protected || []).map(normalize));
    protectedCache.set(dictionary, set);
  }
  return set;
}

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function compiledTemplates() {
  const dictionary = state.dictionary;
  if (!dictionary?.templates) return [];
  let compiled = templateCache.get(dictionary);
  if (!compiled) {
    compiled = dictionary.templates
      .filter((item) => item.source.includes("${") && item.target)
      .map((item) => {
        const parts = item.source.split(/\$\{[^}]*\}/g);
        const slots = parts.length - 1;
        const pattern = parts.map((part) => escapeRegex(part).replace(/\s+/g, "\\s+")).join("([\\s\\S]*?)");
        return { regex: new RegExp(`^${pattern}$`), target: item.target, slots };
      })
      .sort((a, b) => b.regex.source.length - a.regex.source.length);
    templateCache.set(dictionary, compiled);
  }
  return compiled;
}

function translateTemplate(text: string) {
  for (const template of compiledTemplates()) {
    const match = template.regex.exec(text);
    if (!match) continue;
    const values = match.slice(1);
    let index = 0;
    let output = template.target.replace(/\$\{[^}]*\}|⟪\d+⟫/g, (token) => {
      const numbered = /^⟪(\d+)⟫$/.exec(token);
      const value = numbered ? values[Number(numbered[1])] : values[index];
      index += 1;
      return value === undefined ? token : value === text ? value : translateText(value);
    });
    return output;
  }
  return null;
}

function translateMarkdown(input: string) {
  const MARKDOWN_LINK = /\[([^\]]+)\]\(([^)\s]+)\)/g;
  if (!MARKDOWN_LINK.test(input)) return null;
  MARKDOWN_LINK.lastIndex = 0;
  let output = "";
  let cursor = 0;
  let match: RegExpExecArray | null;
  while ((match = MARKDOWN_LINK.exec(input))) {
    output += translateText(input.slice(cursor, match.index));
    output += `[${translateText(match[1])}](${match[2]})`;
    cursor = match.index + match[0].length;
  }
  output += translateText(input.slice(cursor));
  return output;
}

export function translateText(input: string): string {
  if (!localeActive() || typeof input !== "string") return input;
  if (!/[A-Za-z]/.test(input)) return input;
  const key = normalize(input);
  if (!key || protectedSet().has(key)) return input;
  const markdown = translateMarkdown(input);
  if (markdown !== null) return markdown;
  const dictionary = state.dictionary!;
  let translated = Object.prototype.hasOwnProperty.call(dictionary.strings, key) ? dictionary.strings[key] : undefined;
  if (translated === undefined) {
    const fromTemplate = translateTemplate(key);
    if (fromTemplate === null) return input;
    translated = fromTemplate;
  }
  if (!translated || translated === key) return input;
  const leading = /^\s/.test(input) ? input.match(/^\s*/)?.[0] || "" : "";
  const trailing = /\s$/.test(input) ? input.match(/\s*$/)?.[0] || "" : "";
  return `${leading}${translated.trim()}${trailing}`;
}

export function localizeHref(href: string): string {
  if (!localeActive() || typeof href !== "string") return href;
  if (!href.startsWith("/") || href.startsWith("//")) return href;
  const match = /^([^?#]*)(.*)$/.exec(href);
  if (!match) return href;
  const path = match[1] || "/";
  const suffix = match[2] || "";
  if (/\.[a-z0-9]{2,5}$/i.test(path)) return href;
  const clean = path.replace(/\/$/, "") || "/";
  if (isExcludedPath(clean) || LEGAL_PATHS.includes(clean)) return href;
  if (isLocale(clean.split("/")[1] || "")) return href;
  if (state.paths.size && !state.paths.has(clean)) return href;
  return localizedPath(state.locale, clean) + suffix;
}

function localizeUrl(value: string) {
  if (!state.site || !value.startsWith(state.site)) return value;
  const rest = value.slice(state.site.length) || "/";
  if (!rest.startsWith("/")) return value;
  return state.site + localizeHref(rest);
}

const TEXT_PROPS = ["aria-label", "placeholder", "title", "alt", "label", "helperText", "aria-placeholder", "aria-description", "aria-valuetext"];
const INLINE_TAGS = new Set(["a", "span", "strong", "em", "b", "i", "u", "small", "sup", "sub", "abbr", "code", "mark", "br", "wbr", "label"]);
const BLOCK_TAGS = new Set([
  "div", "p", "ul", "ol", "li", "section", "article", "nav", "header", "footer", "table", "thead", "tbody", "tr", "td", "th",
  "h1", "h2", "h3", "h4", "h5", "h6", "button", "form", "textarea", "select", "option", "details", "summary", "figure",
  "blockquote", "main", "aside", "dl", "dt", "dd", "fieldset", "audio", "video", "iframe", "svg",
]);

type ElementLike = { type?: unknown; props?: Record<string, unknown> };

function isElement(value: unknown): value is ElementLike {
  return Boolean(value) && typeof value === "object" && "props" in (value as object) && "type" in (value as object);
}

function elementLang(element: ElementLike) {
  const props = element.props || {};
  const lang = props.lang ?? (props.inputProps as Record<string, unknown> | undefined)?.lang;
  return typeof lang === "string" ? lang : "";
}

function isProtectedElement(element: ElementLike) {
  const type = element.type;
  if (!("children" in (element.props || {}))) return true;
  if (type === "code" || type === "pre" || type === "kbd" || type === "svg" || type === "style" || type === "textarea") return true;
  const lang = elementLang(element);
  if (lang && (type === "textarea" || !lang.toLowerCase().startsWith("en") || type !== "html")) {
    if (type === "html") return false;
    return true;
  }
  if ((element.props || {})["data-speech-sample"] !== undefined) return true;
  return false;
}

function isBlock(child: unknown) {
  return isElement(child) && typeof child.type === "string" && BLOCK_TAGS.has(child.type);
}

function flatten(children: unknown): unknown[] {
  if (Array.isArray(children)) return children.flatMap(flatten);
  return [children];
}

function serialize(children: unknown[], markers: unknown[]): string {
  let output = "";
  for (const child of children) {
    if (child === null || child === undefined || typeof child === "boolean") continue;
    if (typeof child === "string" || typeof child === "number") {
      output += String(child);
      continue;
    }
    if (!isElement(child)) continue;
    const index = markers.length;
    markers.push(child);
    if (isProtectedElement(child) || isBlock(child) || child.type === "br") {
      output += `⟦${index}⟧`;
      continue;
    }
    const inner = serialize(flatten((child.props || {}).children), markers);
    output += `⟦${index}⟧${inner}⟦/${index}⟧`;
  }
  return output;
}

function translateElement(element: ElementLike): unknown {
  if (isProtectedElement(element)) return element;
  const props = { ...(element.props || {}) };
  let changed = false;
  if ("children" in props) {
    const next = translateChildren(props.children, element.type);
    if (next !== props.children) {
      props.children = next;
      changed = true;
    }
  }
  for (const key of TEXT_PROPS) {
    if (typeof props[key] === "string") {
      const next = translateText(props[key] as string);
      if (next !== props[key]) {
        props[key] = next;
        changed = true;
      }
    }
  }
  if (!changed) return element;
  return { ...element, props };
}

function parseMarked(text: string, markers: unknown[]): unknown[] | null {
  const output: unknown[] = [];
  const token = /⟦(\d+)⟧|⟦\/(\d+)⟧/g;
  const stack: { index: number; parts: unknown[] }[] = [];
  let cursor = 0;
  let target = output;
  let match: RegExpExecArray | null;
  const pushText = (value: string) => {
    if (value) target.push(value);
  };
  while ((match = token.exec(text))) {
    pushText(text.slice(cursor, match.index));
    cursor = token.lastIndex;
    if (match[1] !== undefined) {
      const index = Number(match[1]);
      const original = markers[index];
      if (original === undefined) return null;
      const rest = text.slice(cursor);
      const closing = rest.indexOf(`⟦/${index}⟧`);
      const isOpaque = isElement(original) && (isProtectedElement(original) || isBlock(original) || original.type === "br");
      if (isOpaque || closing < 0 && !rest.includes(`⟦/${index}⟧`)) {
        target.push(original);
        continue;
      }
      const frame = { index, parts: [] as unknown[] };
      target.push(frame);
      stack.push(frame);
      target = frame.parts;
    } else {
      const index = Number(match[2]);
      const frame = stack.pop();
      if (!frame || frame.index !== index) return null;
      target = stack.length ? stack[stack.length - 1].parts : output;
    }
  }
  pushText(text.slice(cursor));
  if (stack.length) return null;

  const restore = (items: unknown[]): unknown[] => items.map((item) => {
    if (item && typeof item === "object" && "parts" in (item as object) && "index" in (item as object)) {
      const frame = item as { index: number; parts: unknown[] };
      const original = markers[frame.index] as ElementLike;
      const props = { ...(original.props || {}) };
      const restored = restore(frame.parts);
      if (!("children" in props)) return original;
      props.children = restored.length === 1 ? restored[0] : restored;
      for (const key of TEXT_PROPS) {
        if (typeof props[key] === "string") props[key] = translateText(props[key] as string);
      }
      if (typeof props.href === "string") props.href = localizeHref(props.href);
      return { ...original, props };
    }
    if (isElement(item)) return translateElement(item);
    return item;
  });
  return restore(output);
}

export function translateChildren(children: unknown, type?: unknown): unknown {
  if (!localeActive()) return children;
  if (typeof children === "string") {
    if (type === "script" || type === "style") return children;
    return translateText(children);
  }
  if (typeof children === "number" || children == null || typeof children === "boolean") return children;
  if (isElement(children)) return children;
  if (!Array.isArray(children)) return children;

  const list = flatten(children);
  const hasElement = list.some(isElement);
  const hasText = list.some((child) => typeof child === "string" && /[A-Za-z]/.test(child));
  const hasBlock = list.some(isBlock);
  if (hasElement && hasText && !hasBlock && type !== "script" && type !== "style") {
    const markers: unknown[] = [];
    const serialized = normalize(serialize(list, markers));
    if (serialized.includes("⟦/") && !protectedSet().has(serialized)) {
      const translated = state.dictionary?.strings[serialized];
      const damaged = translated && (/Z\s*Q\s*X|ZQ\d|QXZ|Q\s*z\s*v/i.test(translated) || translated.includes("⁇"));
      if (translated && translated !== serialized && !damaged) {
        const restored = parseMarked(translated, markers);
        if (restored) return restored;
      }
    }
  }
  let changed = false;
  const next = list.map((child) => {
    if (typeof child === "string") {
      const value = type === "script" || type === "style" ? child : translateText(child);
      if (value !== child) changed = true;
      return value;
    }
    if (isElement(child)) {
      const value = child;
      if (value !== child) changed = true;
      return value;
    }
    if (Array.isArray(child)) {
      const value = translateChildren(child, type);
      if (value !== child) changed = true;
      return value;
    }
    return child;
  });
  return changed ? next : children;
}

function translateJsonLd(value: unknown, key = ""): unknown {
  if (Array.isArray(value)) return value.map((item) => translateJsonLd(item, key));
  if (value && typeof value === "object") {
    const output: Record<string, unknown> = {};
    for (const [childKey, child] of Object.entries(value as Record<string, unknown>)) output[childKey] = translateJsonLd(child, childKey);
    if (typeof output.inLanguage === "string") output.inLanguage = LOCALE_TAGS[state.locale];
    return output;
  }
  if (typeof value === "string") {
    if (["url", "item", "@id", "mainEntityOfPage", "image", "logo"].includes(key)) return localizeUrl(value);
    if (["name", "headline", "description", "text", "articleBody", "caption", "alternativeHeadline"].includes(key)) return translateText(value);
  }
  return value;
}

export function translateProps(type: unknown, props: Record<string, unknown> | null | undefined) {
  if (!localeActive() || !props || props.hrefLang || type === "link" || type === "style") return props;
  if (type === "textarea" || type === "code" || type === "pre" || type === "kbd" || type === "style") {
    return props;
  }
  const lang = typeof props.lang === "string" ? props.lang : typeof (props.inputProps as Record<string, unknown> | undefined)?.lang === "string" ? String((props.inputProps as Record<string, unknown>).lang) : "";
  if (lang && type !== "html" && (!lang.toLowerCase().startsWith("en") || type === "p" || type === "div" || type === "span")) {
    const next = { ...props };
    if (typeof next.href === "string") next.href = localizeHref(next.href);
    // A sample language on the input should not keep the field's own labels in English.
    if (typeof props.lang !== "string") {
      for (const key of ["label", "helperText"]) {
        if (typeof next[key] === "string") next[key] = translateText(next[key] as string);
      }
    }
    return next;
  }

  const next: Record<string, unknown> = { ...props };
  if (type === "script" && props.type === "application/ld+json" && props.dangerouslySetInnerHTML && typeof props.dangerouslySetInnerHTML === "object") {
    const html = (props.dangerouslySetInnerHTML as { __html?: string }).__html;
    if (typeof html === "string") {
      try {
        next.dangerouslySetInnerHTML = { __html: JSON.stringify(translateJsonLd(JSON.parse(html))).replace(/</g, "\\u003c") };
      } catch {
        // Keep structured data unchanged if it cannot be parsed.
      }
    }
    return next;
  }
  if ("children" in next && type !== "script") next.children = translateChildren(next.children, type);
  for (const key of TEXT_PROPS) {
    if (typeof next[key] === "string") next[key] = translateText(next[key] as string);
  }
  if (typeof next.href === "string") next.href = localizeHref(next.href);
  if (next.inputProps && typeof next.inputProps === "object") {
    const inputProps = { ...(next.inputProps as Record<string, unknown>) };
    for (const key of TEXT_PROPS) {
      if (typeof inputProps[key] === "string") inputProps[key] = translateText(inputProps[key] as string);
    }
    next.inputProps = inputProps;
  }
  if (type === "html") {
    next.lang = LOCALE_TAGS[state.locale];
    next.dir = state.locale === "ar" ? "rtl" : "ltr";
  }
  if (next.dangerouslySetInnerHTML && typeof next.dangerouslySetInnerHTML === "object" && type !== "script") {
    const html = (next.dangerouslySetInnerHTML as { __html?: string }).__html;
    if (typeof html === "string" && !/[{};]\s*$/.test(html.trim()) && !html.includes("</style")) {
      next.dangerouslySetInnerHTML = { __html: html };
    }
  }
  return next;
}

export function languageAlternates(path: string, origin: string, available: readonly string[] = LOCALES) {
  const clean = path.replace(/\/$/, "") || "/";
  const languages: Record<string, string> = { en: origin + clean, "x-default": origin + clean };
  if (LEGAL_PATHS.includes(clean) || isExcludedPath(clean)) return { en: origin + clean, "x-default": origin + clean };
  for (const locale of available) {
    if (isLocale(locale)) languages[LOCALE_TAGS[locale]] = origin + localizedPath(locale, clean);
  }
  return languages;
}
