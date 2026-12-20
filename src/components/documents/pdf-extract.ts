export type PdfPageText = { page: number; text: string };

export const MAX_PDF_BYTES = 20 * 1024 * 1024;
export const MAX_PDF_PAGES = 300;

export async function extractPdf(file: File): Promise<{ pages: PdfPageText[]; totalPages: number }> {
  if (file.size > MAX_PDF_BYTES) throw new Error("This PDF is larger than 20 MB. Choose a smaller file or copy the pages you need.");
  const bytes = new Uint8Array(await file.arrayBuffer());
  const header = new TextDecoder("latin1").decode(bytes.slice(0, 1024));
  if (!header.includes("%PDF-")) throw new Error("This file is not a readable PDF.");

  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/vendor/pdf.worker.min.mjs";
  let document;
  try {
    document = await pdfjs.getDocument({ data: bytes, isEvalSupported: false, disableAutoFetch: true }).promise;
  } catch (error) {
    const name = error instanceof Error ? error.name : "";
    if (name === "PasswordException") {
      throw new Error("This PDF is password protected. Open an unlocked copy, or copy the text from a viewer that can open it.");
    }
    throw new Error("This PDF could not be opened. It may be damaged or use an unsupported format.");
  }

  if (document.numPages > MAX_PDF_PAGES) {
    await document.destroy();
    throw new Error(`This PDF has ${document.numPages} pages. This reader accepts up to ${MAX_PDF_PAGES} pages.`);
  }

  const pages: PdfPageText[] = [];
  try {
    for (let number = 1; number <= document.numPages; number += 1) {
      const page = await document.getPage(number);
      const content = await page.getTextContent();
      let text = "";
      for (const item of content.items) {
        if (!("str" in item)) continue;
        text += item.str;
        text += item.hasEOL ? "\n" : " ";
      }
      pages.push({ page: number, text: text.replace(/[ \t]+\n/g, "\n").replace(/[ \t]{2,}/g, " ").trim() });
      page.cleanup();
    }
  } finally {
    await document.destroy();
  }
  return { pages, totalPages: document.numPages };
}

export function selectPages(pages: PdfPageText[], from: number, to: number) {
  const start = Math.max(1, Math.min(from, to));
  const end = Math.min(pages.length, Math.max(from, to));
  return pages
    .filter((page) => page.page >= start && page.page <= end)
    .map((page) => `[Page ${page.page}]\n${page.text || "(No selectable text on this page.)"}`)
    .join("\n\n");
}
