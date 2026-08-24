import mammoth from "mammoth";
import pdfParse from "pdf-parse";
import { getOcrWorker } from "@/lib/ocr-worker";

const DOCX_MIME = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
const DOC_MIME = "application/msword";

export type DocumentKind = "image" | "pdf" | "docx" | "doc";

export function detectDocumentKind(file: { type: string; name: string }): DocumentKind | null {
  const name = file.name.toLowerCase();
  if (file.type.startsWith("image/")) return "image";
  if (file.type === "application/pdf" || name.endsWith(".pdf")) return "pdf";
  if (file.type === DOCX_MIME || name.endsWith(".docx")) return "docx";
  if (file.type === DOC_MIME || name.endsWith(".doc")) return "doc";
  return null;
}

export class DocumentReadError extends Error {}

/** Extracts raw text from an uploaded document, dispatched by format. */
export async function extractTextFromDocument(buffer: Buffer, kind: DocumentKind): Promise<string> {
  switch (kind) {
    case "image": {
      const worker = await getOcrWorker();
      const {
        data: { text },
      } = await worker.recognize(buffer);
      return text;
    }
    case "pdf": {
      const data = await pdfParse(buffer);
      if (data.text.trim().length < 20) {
        throw new DocumentReadError(
          "This PDF doesn't seem to have readable text — it may be a scanned image. Try uploading it as a photo instead.",
        );
      }
      return data.text;
    }
    case "docx": {
      const result = await mammoth.extractRawText({ buffer });
      return result.value;
    }
    case "doc": {
      try {
        const result = await mammoth.extractRawText({ buffer });
        return result.value;
      } catch {
        throw new DocumentReadError(
          "Older .doc files aren't supported yet — please save as .docx or PDF, or upload a photo instead.",
        );
      }
    }
  }
}
