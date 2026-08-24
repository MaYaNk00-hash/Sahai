import { NextResponse } from "next/server";
import { detectDocumentKind, DocumentReadError, extractTextFromDocument } from "@/lib/document-text";
import { extractProfileFieldsFromText } from "@/lib/ocr-extract";

const MAX_BYTES = 10 * 1024 * 1024;

export async function POST(request: Request) {
  const formData = await request.formData().catch(() => null);
  const file = formData?.get("file");

  if (!file || !(file instanceof File)) {
    return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
  }

  const kind = detectDocumentKind(file);
  if (!kind) {
    return NextResponse.json(
      { error: "Please upload an image (JPG/PNG/WebP), a PDF, or a Word document (.docx)" },
      { status: 400 },
    );
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: "File too large (max 10MB)" }, { status: 400 });
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    // The file itself is never written to disk or stored server-side —
    // only the extracted text and structured fields leave this function.
    const text = await extractTextFromDocument(buffer, kind);
    const fields = extractProfileFieldsFromText(text);
    return NextResponse.json({ fields, rawTextPreview: text.slice(0, 2000) });
  } catch (err) {
    const message =
      err instanceof DocumentReadError
        ? err.message
        : "Could not read that document. Please try a clearer file, or fill the form manually.";
    return NextResponse.json({ error: message }, { status: 422 });
  }
}
