type Tone = "good" | "warning" | "critical" | "neutral";

const TONE_TEXT: Record<Tone, string> = {
  good: "text-emerald-700 dark:text-emerald-400",
  warning: "text-amber-700 dark:text-amber-400",
  critical: "text-red-700 dark:text-red-400",
  neutral: "text-zinc-900 dark:text-zinc-100",
};

export default function StatTile({
  label,
  value,
  sublabel,
  tone = "neutral",
}: {
  label: string;
  value: string;
  sublabel?: string;
  tone?: Tone;
}) {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
      <p className="text-xs font-medium text-zinc-500 dark:text-zinc-500">{label}</p>
      <p className={`mt-1 text-2xl font-semibold tabular-nums ${TONE_TEXT[tone]}`}>{value}</p>
      {sublabel && <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-500">{sublabel}</p>}
    </div>
  );
}
