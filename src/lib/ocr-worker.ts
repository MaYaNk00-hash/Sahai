import { createWorker, type Worker } from "tesseract.js";

declare global {
  var __sahaiOcrWorker: Promise<Worker> | undefined;
}

/** Reuse one Tesseract worker across requests instead of paying init cost every call. */
export function getOcrWorker(): Promise<Worker> {
  if (!globalThis.__sahaiOcrWorker) {
    globalThis.__sahaiOcrWorker = createWorker("eng");
  }
  return globalThis.__sahaiOcrWorker;
}
