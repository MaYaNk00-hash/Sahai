import SpeakButton from "@/components/SpeakButton";
import type { FeedbackStats } from "@/lib/db";
import type { SchemeMatch } from "@/lib/types";
import ConfidenceBadge from "./ConfidenceBadge";
import FeedbackButtons from "./FeedbackButtons";

export default function SchemeCard({
  match,
  language,
  simplified,
  feedbackStats,
}: {
  match: SchemeMatch;
  language: "en" | "hi";
  simplified: boolean;
  feedbackStats: FeedbackStats;
}) {
  const { scheme, eligible, confidence, needsCaReview, staleData, matchedCriteria, unmatchedCriteria, explanation, simpleExplanation } = match;
  const shownExplanation = (simplified ? simpleExplanation : explanation)[language];

  return (
    <div
      className={`rounded-xl border p-5 ${
        eligible
          ? "border-emerald-200 bg-emerald-50/40 dark:border-emerald-900/50 dark:bg-emerald-950/20"
          : "border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950"
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="font-semibold text-zinc-900 dark:text-zinc-50">{scheme.name}</h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-500">{scheme.authority}</p>
        </div>
        <span
          className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
            eligible
              ? "bg-emerald-600 text-white"
              : "bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-400"
          }`}
        >
          {eligible
            ? language === "hi" ? "पात्र" : "Eligible"
            : language === "hi" ? "अपात्र" : "Not eligible"}
        </span>
      </div>

      <div className="mt-3 flex items-start gap-2">
        <p className="text-sm text-zinc-700 dark:text-zinc-300">{shownExplanation}</p>
        <SpeakButton text={shownExplanation} language={language} />
      </div>

      <div className="mt-3">
        <ConfidenceBadge confidence={confidence} needsCaReview={needsCaReview} language={language} />
      </div>

      <div className="mt-3 text-xs text-zinc-600 dark:text-zinc-400">
        <p className="font-medium text-zinc-700 dark:text-zinc-300">
          {eligible
            ? language === "hi" ? "आप क्यों पात्र हैं" : "Why you qualify"
            : language === "hi" ? "आप अभी पात्र क्यों नहीं हैं" : "Why you don't qualify yet"}
        </p>
        <ul className="mt-1.5 flex flex-col gap-1">
          {matchedCriteria.map((c) => (
            <li key={c} className="text-emerald-700 dark:text-emerald-400">✓ {c}</li>
          ))}
          {unmatchedCriteria.map((c) => (
            <li key={c} className="text-red-600 dark:text-red-400">✗ {c}</li>
          ))}
        </ul>
      </div>

      <div className="mt-3 border-t border-zinc-100 pt-3 dark:border-zinc-900">
        <FeedbackButtons schemeId={scheme.id} initialStats={feedbackStats} language={language} />
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 pt-3 text-xs text-zinc-500 dark:border-zinc-900 dark:text-zinc-500">
        <span>
          {language === "hi" ? "स्रोत" : "Source"}: {scheme.authority} ·{" "}
          {language === "hi" ? "अंतिम सत्यापन" : "last verified"} {scheme.lastVerified}
          {staleData && (
            <span className="ml-1 text-amber-600 dark:text-amber-400">
              ({language === "hi" ? "पुराना डेटा" : "stale"})
            </span>
          )}
        </span>
        <a
          href={scheme.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-zinc-700 underline dark:text-zinc-300"
        >
          {language === "hi" ? "मूल स्रोत देखें" : "View original source"} →
        </a>
      </div>
    </div>
  );
}
