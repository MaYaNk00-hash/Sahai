import fs from "node:fs";
import path from "node:path";
import { SEED_SCHEMES } from "@/lib/seed-data/schemes";
import type { Scheme } from "@/lib/types";

const KB_SCHEMES_PATH = path.join(process.cwd(), "data", "knowledge-base", "schemes.json");
const KB_META_PATH = path.join(process.cwd(), "data", "knowledge-base", "meta.json");

export interface KnowledgeBaseInfo {
  schemes: Scheme[];
  source: "crawler" | "seed";
  lastCrawled?: string;
  sourcesTracked?: number;
}

/**
 * Prefer the live output of the crawler pipeline (scripts/crawler.js) when
 * present; fall back to the checked-in seed dataset so the app always has
 * something to show, even before the crawler has ever been run.
 */
export function loadKnowledgeBase(): KnowledgeBaseInfo {
  try {
    if (fs.existsSync(KB_SCHEMES_PATH)) {
      const schemes = JSON.parse(fs.readFileSync(KB_SCHEMES_PATH, "utf-8")) as Scheme[];
      if (Array.isArray(schemes) && schemes.length > 0) {
        let lastCrawled: string | undefined;
        let sourcesTracked: number | undefined;
        if (fs.existsSync(KB_META_PATH)) {
          const meta = JSON.parse(fs.readFileSync(KB_META_PATH, "utf-8"));
          lastCrawled = meta.lastCrawled;
          sourcesTracked = meta.sourcesTracked;
        }
        return { schemes, source: "crawler", lastCrawled, sourcesTracked };
      }
    }
  } catch {
    // Corrupt or partial crawler output — fall back to seed data below.
  }
  return { schemes: SEED_SCHEMES, source: "seed" };
}
