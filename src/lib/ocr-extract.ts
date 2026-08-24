import { GST_STATE_CODES } from "@/lib/gst-state-codes";
import type { Sector } from "@/lib/types";

export interface ExtractedProfileFields {
  businessName?: string;
  ownerName?: string;
  state?: string;
  sector?: Sector;
  enterpriseCategory?: "Micro" | "Small" | "Medium";
  isGstRegistered?: boolean;
  isUdyamRegistered?: boolean;
  gstin?: string;
  udyamNumber?: string;
}

const GSTIN_RE = /\b(\d{2})[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]\b/;
const UDYAM_RE = /UDYAM-([A-Z]{2})-\d{2}-\d{7}/i;

const NAME_LABEL_RE =
  /(?:legal name of (?:the )?(?:business|enterprise)|name of (?:the )?enterprise|name of (?:the )?business|trade name|business name)\s*[:\-]\s*([^\n]+)/i;
const OWNER_LABEL_RE =
  /(?:proprietor(?:'s)? name|owner name|applicant name|name of applicant|name of (?:the )?owner)\s*[:\-]\s*([^\n]+)/i;

function cleanLine(raw: string): string {
  return raw
    .replace(/[|_]+/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim();
}

/**
 * Mocked "LLM structured extraction" step for uploaded documents (see
 * architecture doc: Document OCR + Extraction). Rather than calling a
 * vision-language model, this applies deterministic regex/keyword rules to
 * raw OCR text from a GST certificate, Udyam registration certificate, or
 * similar document. It only ever returns fields it's actually confident
 * about — the intake form pre-fills them but leaves everything editable,
 * since this is a best-effort auto-fill, not a source of truth.
 */
export function extractProfileFieldsFromText(rawText: string): ExtractedProfileFields {
  const text = rawText.replace(/\r/g, "");
  const result: ExtractedProfileFields = {};

  const gstinMatch = text.match(GSTIN_RE);
  if (gstinMatch) {
    result.gstin = gstinMatch[0].toUpperCase();
    result.isGstRegistered = true;
    const stateCode = gstinMatch[1];
    if (GST_STATE_CODES[stateCode]) {
      result.state = GST_STATE_CODES[stateCode];
    }
  }

  const udyamMatch = text.match(UDYAM_RE);
  if (udyamMatch) {
    result.udyamNumber = udyamMatch[0].toUpperCase();
    result.isUdyamRegistered = true;
  }

  const nameMatch = text.match(NAME_LABEL_RE);
  if (nameMatch) {
    result.businessName = cleanLine(nameMatch[1]).slice(0, 200);
  }

  const ownerMatch = text.match(OWNER_LABEL_RE);
  if (ownerMatch) {
    result.ownerName = cleanLine(ownerMatch[1]).slice(0, 200);
  }

  if (/\bmicro\b/i.test(text)) result.enterpriseCategory = "Micro";
  else if (/\bsmall\b/i.test(text)) result.enterpriseCategory = "Small";
  else if (/\bmedium\b/i.test(text)) result.enterpriseCategory = "Medium";

  if (/\bmanufactur/i.test(text)) result.sector = "Manufacturing";
  else if (/\btrading\b/i.test(text)) result.sector = "Trading";
  else if (/\bservices?\b/i.test(text) && /\b(activity|sector|nic|classification)\b/i.test(text)) {
    result.sector = "Services";
  }

  return result;
}
