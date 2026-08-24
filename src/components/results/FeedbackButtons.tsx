"use client";

import { useState } from "react";
import type { FeedbackStats } from "@/lib/db";
import type { Language } from "@/lib/types";

const MIN_RESPONSES_TO_SHOW_RATE = 5;

export default function FeedbackButtons({
  schemeId,
  initialStats,
  language,
}: {
  schemeId: string;
  initialStats: FeedbackStats;
  language: Language;
}) {
  const [stats, setStats] = useState(initialStats);
  const [voted, setVoted] = useState<"correct" | "incorrect" | null>(null);
  const t = (en: string, hi: string) => (language === "hi" ? hi : en);

  async function vote(correct: boolean) {
    if (voted) return;
    setVoted(correct ? "correct" : "incorrect");
    setStats((s) => ({ total: s.total + 1, correctCount: s.correctCount + (correct ? 1 : 0) }));
    try {
      await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ schemeId, correct }),
      });
    } catch {
      // Best-effort — the optimistic UI update already reflects the user's vote.
    }
  }

  const accuratePct =
    stats.total >= MIN_RESPONSES_TO_SHOW_RATE ? Math.round((stats.correctCount / stats.total) * 100) : null;

  return (
    <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-500">
      <span>{t("Was this match right?", "क्या यह मेल सही था?")}</span>
      <button
        type="button"
        onClick={() => vote(true)}
        disabled={voted !== null}
        className={`rounded-full border px-2 py-0.5 ${
          voted === "correct"
            ? "border-emerald-600 bg-emerald-50 text-emerald-700 dark:border-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400"
            : "border-zinc-300 hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-900"
        }`}
      >
        👍
      </button>
      <button
        type="button"
        onClick={() => vote(false)}
        disabled={voted !== null}
        className={`rounded-full border px-2 py-0.5 ${
          voted === "incorrect"
            ? "border-red-600 bg-red-50 text-red-700 dark:border-red-700 dark:bg-red-950/30 dark:text-red-400"
            : "border-zinc-300 hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-900"
        }`}
      >
        👎
      </button>
      <span>
        {accuratePct != null
          ? t(`${accuratePct}% of ${stats.total} responses said accurate`, `${stats.total} में से ${accuratePct}% ने सही बताया`)
          : t(
              `Not enough feedback yet${stats.total > 0 ? ` (${stats.total} so far)` : ""}`,
              `अभी पर्याप्त प्रतिक्रिया नहीं${stats.total > 0 ? ` (अब तक ${stats.total})` : ""}`,
            )}
      </span>
    </div>
  );
}
