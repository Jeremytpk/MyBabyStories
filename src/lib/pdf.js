import * as pdfjsLib from "pdfjs-dist";
import pdfWorkerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

const THUMB_WIDTH = 420; // px — small enough to keep memory/time reasonable
const MAX_PAGES = 60; // soft cap so a huge scanned PDF can't hang the browser

// Parses a PDF client-side: renders each page to an image (so any embedded
// pictures are visible) and extracts its plain text. onProgress(current,
// total) is called as each page finishes so the UI can show real progress.
export async function parsePdf(file, onProgress) {
  const buffer = await file.arrayBuffer();
  let pdf;
  try {
    pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
  } catch (e) {
    if (e instanceof pdfjsLib.PasswordException) {
      throw new Error("This PDF is password-protected. Remove the password and try again.");
    }
    if (e instanceof pdfjsLib.InvalidPDFException) {
      throw new Error("This file doesn't look like a valid PDF — it may be corrupted, or renamed from a different file type.");
    }
    console.error("PDF load failed:", e);
    throw new Error(`Couldn't open this PDF (${e.message || e.name || "unknown error"}).`);
  }
  const pageCount = pdf.numPages;
  const limit = Math.min(pageCount, MAX_PAGES);
  const pages = [];

  for (let pageNum = 1; pageNum <= limit; pageNum++) {
    try {
      const page = await pdf.getPage(pageNum);

      const viewport = page.getViewport({ scale: 1 });
      const scale = THUMB_WIDTH / viewport.width;
      const scaledViewport = page.getViewport({ scale });
      const canvas = document.createElement("canvas");
      canvas.width = Math.ceil(scaledViewport.width);
      canvas.height = Math.ceil(scaledViewport.height);
      const ctx = canvas.getContext("2d");
      await page.render({ canvas, canvasContext: ctx, viewport: scaledViewport }).promise;
      const image = canvas.toDataURL("image/jpeg", 0.82);

      const textContent = await page.getTextContent();
      const text = textContent.items.map((item) => item.str).join(" ").replace(/\s+/g, " ").trim();

      pages.push({ pageNum, image, text });
      page.cleanup();
    } catch (e) {
      console.error(`Failed to read page ${pageNum}:`, e);
      throw new Error(`Couldn't read page ${pageNum} of ${limit} (${e.message || e.name || "unknown error"}).`);
    }
    onProgress && onProgress(pageNum, limit);
  }

  return { pages, pageCount, truncated: pageCount > limit };
}
