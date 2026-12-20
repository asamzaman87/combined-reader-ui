import JSZip from "jszip";

export type EpubChapter = { title: string; text: string; href: string };

const MAX_FILE_BYTES = 25 * 1024 * 1024;
const MAX_UNCOMPRESSED_BYTES = 60 * 1024 * 1024;
const MAX_ENTRIES = 2000;

function resolvePath(base: string, relative: string) {
  const clean = decodeURIComponent(relative.split("#")[0]);
  if (/^[a-z]+:/i.test(clean)) return "";
  const parts = (base.includes("/") ? base.slice(0, base.lastIndexOf("/") + 1) : "").split("/").filter(Boolean);
  for (const part of clean.split("/")) {
    if (!part || part === ".") continue;
    if (part === "..") parts.pop();
    else parts.push(part);
  }
  return parts.join("/");
}

function textFromXhtml(source: string) {
  const parsed = new DOMParser().parseFromString(source, "application/xhtml+xml");
  const document = parsed.querySelector("parsererror")
    ? new DOMParser().parseFromString(source, "text/html")
    : parsed;
  document.querySelectorAll("script, style, iframe, object, embed, link, svg, noscript, template").forEach((node) => node.remove());
  document.querySelectorAll("img, image, audio, video, source").forEach((node) => {
    const alt = node.getAttribute("alt");
    if (alt) node.replaceWith(document.createTextNode(` ${alt} `));
    else node.remove();
  });
  document.querySelectorAll("p, div, h1, h2, h3, h4, h5, h6, li, br, blockquote, tr, section").forEach((node) => {
    node.append(document.createTextNode("\n"));
  });
  const title = document.querySelector("h1, h2, title")?.textContent?.trim() || "";
  const body = document.querySelector("body") ?? document.documentElement;
  const text = (body.textContent || "")
    .replace(/[ \t]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  return { title, text };
}

export async function extractEpub(file: File): Promise<{ title: string; chapters: EpubChapter[] }> {
  if (file.size > MAX_FILE_BYTES) throw new Error("This EPUB is larger than 25 MB. Choose a smaller book.");
  const bytes = await file.arrayBuffer();
  const signature = new Uint8Array(bytes.slice(0, 4));
  if (!(signature[0] === 0x50 && signature[1] === 0x4b)) throw new Error("This file is not an EPUB archive.");

  let zip: JSZip;
  try {
    zip = await JSZip.loadAsync(bytes);
  } catch {
    throw new Error("This EPUB archive could not be opened.");
  }

  const entries = Object.values(zip.files);
  if (entries.length > MAX_ENTRIES) throw new Error("This EPUB contains too many files to open safely.");
  let uncompressed = 0;
  for (const entry of entries) {
    const size = (entry as unknown as { _data?: { uncompressedSize?: number } })._data?.uncompressedSize ?? 0;
    uncompressed += size;
    if (uncompressed > MAX_UNCOMPRESSED_BYTES) {
      throw new Error("This EPUB expands beyond the 60 MB limit for this reader.");
    }
  }

  if (zip.file("META-INF/encryption.xml")) {
    const encryption = await zip.file("META-INF/encryption.xml")!.async("string");
    if (/EncryptedData/i.test(encryption) && !/idpf\.org\/2008\/embedding|ns\.adobe\.com\/pdf\/enc#RC/i.test(encryption)) {
      throw new Error("This EPUB appears to be protected by DRM. Use a DRM-free copy.");
    }
    if (/EncryptedData/i.test(encryption) && /EncryptedKey|KeyInfo/i.test(encryption) && !/embedding/i.test(encryption)) {
      throw new Error("This EPUB appears to be protected by DRM. Use a DRM-free copy.");
    }
  }

  const containerFile = zip.file("META-INF/container.xml");
  if (!containerFile) throw new Error("This archive is missing the EPUB container file.");
  const container = new DOMParser().parseFromString(await containerFile.async("string"), "application/xml");
  const rootPath = container.querySelector("rootfile")?.getAttribute("full-path");
  if (!rootPath || !zip.file(rootPath)) throw new Error("This EPUB does not name a readable package file.");

  const opf = new DOMParser().parseFromString(await zip.file(rootPath)!.async("string"), "application/xml");
  if (opf.querySelector("parsererror")) throw new Error("The EPUB package file could not be read.");
  const title = opf.getElementsByTagName("dc:title")[0]?.textContent?.trim() || file.name.replace(/\.epub$/i, "");
  const manifest = new Map<string, string>();
  opf.querySelectorAll("manifest > item").forEach((item) => {
    const id = item.getAttribute("id");
    const href = item.getAttribute("href");
    const media = item.getAttribute("media-type") || "";
    if (id && href && /xhtml|html/.test(media)) manifest.set(id, resolvePath(rootPath, href));
  });

  const chapters: EpubChapter[] = [];
  const refs = Array.from(opf.querySelectorAll("spine > itemref"));
  for (const ref of refs) {
    if (ref.getAttribute("linear") === "no") continue;
    const href = manifest.get(ref.getAttribute("idref") || "");
    if (!href) continue;
    const entry = zip.file(href);
    if (!entry) continue;
    const content = textFromXhtml(await entry.async("string"));
    if (!content.text) continue;
    chapters.push({
      title: content.title || `Chapter ${chapters.length + 1}`,
      text: content.text,
      href,
    });
  }
  if (!chapters.length) throw new Error("No readable chapters were found in this EPUB.");
  return { title, chapters };
}
