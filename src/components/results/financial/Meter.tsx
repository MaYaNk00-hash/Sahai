type Tone = "good" | "warning" | "critical" | "neutral";

const TONE_FILL: Record<Tone, string> = {
  good: "bg-emerald-600",
  warning: "bg-amber-500",
  critical: "bg-red-600",
  neutral: "bg-zinc-500",
};

/** A single ratio (0-1) against a track, with an optional marker for a reference point (e.g. peer average). */
export default function Meter({
  label,
  valueLabel,
  fraction,
  tone = "neutral",
  markerFraction,
  markerLabel,
}: {
  label: string;
  valueLabel: string;
  fraction: number;
  tone?: Tone;
  markerFraction?: number;
  markerLabel?: string;
}) {
  const clipped = Math.max(0, Math.min(1, fraction));

  return (
    <div>
      <div className="flex items-baseline justify-between text-xs">
        <span className="font-medium text-zinc-600 dark:text-zinc-400">{label}</span>
        <span className="font-semibold text-zinc-900 dark:text-zinc-100">{valueLabel}</span>
      </div>
      <div className="relative mt-1.5 h-3 rounded-full bg-zinc-200 dark:bg-zinc-800">
        <div
          className={`h-full rounded-full ${TONE_FILL[tone]}`}
          style={{ width: `${clipped * 100}%` }}
        />
        {markerFraction != null && (
          <div
            className="absolute top-[-3px] h-[18px] w-[2px] bg-zinc-900 dark:bg-zinc-100"
            style={{ left: `${Math.max(0, Math.min(1, markerFraction)) * 100}%` }}
            title={markerLabel}
          />
        )}
      </div>
      {markerLabel && (
        <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-500">{markerLabel}</p>
      )}
    </div>
  );
}
