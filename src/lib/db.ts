import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";

/**
 * Server-side storage for exactly one thing: anonymous, aggregate
 * thumbs-up/down feedback on scheme matches (scheme id + boolean, no
 * profile data, no identity). Business profiles and uploaded documents are
 * never persisted here — see src/lib/local-profile-store.ts, which keeps
 * that data encrypted on the user's own device instead.
 */

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "sahai.db");

declare global {
  var __sahaiDb: DatabaseSync | undefined;
}

function getDb(): DatabaseSync {
  if (globalThis.__sahaiDb) return globalThis.__sahaiDb;

  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

  const db = new DatabaseSync(DB_PATH);
  db.exec(`
    CREATE TABLE IF NOT EXISTS scheme_feedback (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      scheme_id TEXT NOT NULL,
      correct INTEGER NOT NULL,
      created_at TEXT NOT NULL
    )
  `);
  globalThis.__sahaiDb = db;
  return db;
}

export function recordSchemeFeedback(schemeId: string, correct: boolean): void {
  const db = getDb();
  db.prepare(`INSERT INTO scheme_feedback (scheme_id, correct, created_at) VALUES (?, ?, ?)`).run(
    schemeId,
    correct ? 1 : 0,
    new Date().toISOString(),
  );
}

export interface FeedbackStats {
  total: number;
  correctCount: number;
}

export function getSchemeFeedbackStats(schemeId: string): FeedbackStats {
  const db = getDb();
  const row = db
    .prepare(`SELECT COUNT(*) AS total, SUM(correct) AS correctCount FROM scheme_feedback WHERE scheme_id = ?`)
    .get(schemeId) as { total: number; correctCount: number | null };
  return { total: row.total, correctCount: row.correctCount ?? 0 };
}
