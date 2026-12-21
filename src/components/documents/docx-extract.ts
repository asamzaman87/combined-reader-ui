import JSZip from "jszip";

export type DocxBlock =
  | { kind: "heading"; level: number; text: string }
  | { kind: "paragraph"; text: string; footnotes: number[] }
  | { kind: "table"; rows: string[][] };

export type DocxSection = {
  id: string;
  title: string;
  level: number;
  blocks: DocxBlock[];
};

export type DocxContent = {
  sections: DocxSection[];
  footnotes: { id: number; text: string }[];
  ignored: string[];
};

const MAX_FILE_BYTES = 20 * 1024 * 1024;
const MAX_UNCOMPRESSED_BYTES = 60 * 1024 * 1024;
const MAX_ENTRIES = 2000;
const W = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";

function elements(parent: Element | Document, name: string) {
  return Array.from(parent.getElementsByTagNameNS(W, name));
}

function parseXml(source: string, label: string) {
  const parsed = new DOMParser().parseFromString(source, "application/xml");
  if (parsed.querySelector("parsererror")) throw new Error(`${label} could not be read. The document may be damaged.`);
  return parsed;
}

function paragraphText(paragraph: Element, footnotes: number[]) {
  let text = "";
  const walk = (node: Node) => {
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    const element = node as Element;
    if (element.namespaceURI !== W) {
      if (element.localName === "oMath") return;
    }
    switch (element.localName) {
      case "t":
        if (element.namespaceURI === W) text += element.textContent || "";
        return;
      case "tab":
        text += "\t";
        return;
      case "br":
      case "cr":
        text += "\n";
        return;
      case "footnoteReference": {
        const id = Number(element.getAttributeNS(W, "id"));
        if (Number.isFinite(id) && id > 0) {
          footnotes.push(id);
          text += ` [footnote ${id}]`;
        }
        return;
      }
      case "del":
      case "instrText":
      case "drawing":
      case "pict":
      case "object":
        return;
      default:
        element.childNodes.forEach(walk);
    }
  };
  paragraph.childNodes.forEach(walk);
  return text.replace(/[ \u00a0]+/g, " ").replace(/ *\n */g, "\n").trim();
}

function headingLevel(paragraph: Element, styles: Map<string, number>) {
  const style = elements(paragraph, "pStyle")[0]?.getAttributeNS(W, "val") || "";
  const outline = elements(paragraph, "outlineLvl")[0]?.getAttributeNS(W, "val");
  if (outline !== undefined && outline !== null && /^\d$/.test(outline)) return Number(outline) + 1;
  if (styles.has(style)) return styles.get(style)!;
  const match = style.match(/^Heading(\d)$/i);
  return match ? Number(match[1]) : 0;
}

function cellText(cell: Element) {
  return elements(cell, "p")
    .map((paragraph) => paragraphText(paragraph, []))
    .filter(Boolean)
    .join(" ");
}

export async function extractDocx(file: File): Promise<DocxContent> {
  if (/\.doc$/i.test(file.name)) {
    throw new Error("Classic .doc files are not supported here. Save the document as .docx and open it again.");
  }
  if (file.size > MAX_FILE_BYTES) throw new Error("This document is larger than 20 MB. Choose a smaller file.");
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (bytes[0] === 0xd0 && bytes[1] === 0xcf && bytes[2] === 0x11 && bytes[3] === 0xe0) {
    throw new Error("This file is a classic Word document or a password-protected document. Save an unprotected copy as .docx.");
  }
  if (!(bytes[0] === 0x50 && bytes[1] === 0x4b)) throw new Error("This file is not a .docx document.");

  let zip: JSZip;
  try {
    zip = await JSZip.loadAsync(bytes);
  } catch {
    throw new Error("This .docx file could not be opened. It may be damaged.");
  }
  const entries = Object.values(zip.files);
  if (entries.length > MAX_ENTRIES) throw new Error("This document contains too many parts to open safely.");
  let uncompressed = 0;
  for (const entry of entries) {
    uncompressed += (entry as unknown as { _data?: { uncompressedSize?: number } })._data?.uncompressedSize ?? 0;
    if (uncompressed > MAX_UNCOMPRESSED_BYTES) throw new Error("This document expands beyond the 60 MB limit for this reader.");
  }
  const documentFile = zip.file("word/document.xml");
  if (!documentFile) throw new Error("This archive does not contain a Word document.");

  const styles = new Map<string, number>();
  const stylesFile = zip.file("word/styles.xml");
  if (stylesFile) {
    const parsed = parseXml(await stylesFile.async("string"), "The style list");
    for (const style of elements(parsed, "style")) {
      const id = style.getAttributeNS(W, "styleId") || "";
      const name = elements(style, "name")[0]?.getAttributeNS(W, "val") || "";
      const match = name.match(/^heading (\d)$/i) || id.match(/^Heading(\d)$/i);
      if (id && match) styles.set(id, Number(match[1]));
    }
  }

  const footnotes: { id: number; text: string }[] = [];
  const footnotesFile = zip.file("word/footnotes.xml");
  if (footnotesFile) {
    const parsed = parseXml(await footnotesFile.async("string"), "The footnotes");
    for (const note of elements(parsed, "footnote")) {
      const id = Number(note.getAttributeNS(W, "id"));
      const type = note.getAttributeNS(W, "type");
      if (!Number.isFinite(id) || id <= 0 || (type && type !== "normal")) continue;
      const text = elements(note, "p").map((paragraph) => paragraphText(paragraph, [])).filter(Boolean).join(" ");
      if (text) footnotes.push({ id, text });
    }
  }

  const ignored: string[] = [];
  if (entries.some((entry) => /^word\/media\//.test(entry.name))) ignored.push("Images are skipped.");
  if (entries.some((entry) => /^word\/embeddings\//.test(entry.name))) ignored.push("Embedded objects are skipped.");
  if (zip.file("word/comments.xml")) ignored.push("Comments are skipped.");
  if (zip.file("word/header1.xml") || zip.file("word/footer1.xml")) ignored.push("Headers and footers are skipped.");

  const parsed = parseXml(await documentFile.async("string"), "The document text");
  const body = elements(parsed, "body")[0];
  if (!body) throw new Error("This document has no readable body.");

  const sections: DocxSection[] = [];
  let current: DocxSection = { id: "section-0", title: "Beginning of document", level: 0, blocks: [] };
  sections.push(current);

  for (const node of Array.from(body.children)) {
    if (node.namespaceURI !== W) continue;
    if (node.localName === "p") {
      const notes: number[] = [];
      const text = paragraphText(node, notes);
      if (!text) continue;
      const level = headingLevel(node, styles);
      if (level > 0) {
        current = { id: `section-${sections.length}`, title: text, level, blocks: [{ kind: "heading", level, text }] };
        sections.push(current);
      } else {
        current.blocks.push({ kind: "paragraph", text, footnotes: notes });
      }
    } else if (node.localName === "tbl") {
      const rows = elements(node, "tr").map((row) => Array.from(row.children).filter((cell) => cell.localName === "tc").map(cellText));
      if (rows.some((row) => row.some(Boolean))) current.blocks.push({ kind: "table", rows });
    } else if (node.localName === "sdt") {
      for (const paragraph of elements(node, "p")) {
        const text = paragraphText(paragraph, []);
        if (text) current.blocks.push({ kind: "paragraph", text, footnotes: [] });
      }
    }
  }

  const filled = sections.filter((section) => section.blocks.length);
  if (!filled.length) throw new Error("No readable text was found in this document.");
  return { sections: filled, footnotes, ignored };
}

export function tableAsSpeech(rows: string[][], useHeaders: boolean) {
  if (!rows.length) return "";
  const [header, ...body] = rows;
  if (!useHeaders || rows.length < 2) {
    return rows.map((row) => row.filter(Boolean).join(", ")).filter(Boolean).join(".\n");
  }
  return body
    .map((row) => row.map((cell, index) => (cell ? `${header[index] || `Column ${index + 1}`}: ${cell}` : "")).filter(Boolean).join(", "))
    .filter(Boolean)
    .join(".\n");
}

export function sectionAsSpeech(
  section: DocxSection,
  options: { tables: boolean; tableHeaders: boolean; footnotes: Map<number, string> | null },
) {
  const parts: string[] = [];
  for (const block of section.blocks) {
    if (block.kind === "heading") parts.push(`${block.text}.`);
    if (block.kind === "table" && options.tables) parts.push(tableAsSpeech(block.rows, options.tableHeaders));
    if (block.kind === "paragraph") {
      let text = block.text;
      if (options.footnotes) {
        for (const id of block.footnotes) {
          const note = options.footnotes.get(id);
          if (note) text = text.replace(` [footnote ${id}]`, ` (Footnote: ${note})`);
        }
      } else {
        text = text.replace(/ \[footnote \d+\]/g, "");
      }
      parts.push(text);
    }
  }
  return parts.filter(Boolean).join("\n\n");
}
