export default function ConfidenceBadge({
  confidence,
  needsCaReview,
  language,
}: {
  confidence: number;
  needsCaReview: boolean;
  language: "en" | "hi";
}) {
  const pct = Math.round(confidence * 100);
  const color =
    pct >= 85 ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300" :
    pct >= 60 ? "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300" :
    "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300";

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${color}`}>
        {language === "hi" ? "विश्वसनीयता" : "Confidence"}: {pct}%
      </span>
      {needsCaReview && (
        <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
          {language === "hi" ? "CA से पुष्टि करें" : "Verify with a CA"}
        </span>
      )}
    </div>
  );
}
