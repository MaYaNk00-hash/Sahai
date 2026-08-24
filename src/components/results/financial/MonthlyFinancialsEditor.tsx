import type { Language, MonthlyFinancialRecord } from "@/lib/types";

const inputClass =
  "w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-sm text-zinc-900 outline-none focus:border-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-100";

export default function MonthlyFinancialsEditor({
  records,
  onChange,
  language,
}: {
  records: MonthlyFinancialRecord[];
  onChange: (records: MonthlyFinancialRecord[]) => void;
  language: Language;
}) {
  const t = (en: string, hi: string) => (language === "hi" ? hi : en);

  function updateRow(index: number, patch: Partial<MonthlyFinancialRecord>) {
    onChange(records.map((r, i) => (i === index ? { ...r, ...patch } : r)));
  }

  function addRow() {
    const nextLabel = `${t("Month", "माह")} ${records.length + 1}`;
    onChange([...records, { month: nextLabel, revenue: 0, expenses: 0 }]);
  }

  function removeRow(index: number) {
    onChange(records.filter((_, i) => i !== index));
  }

  return (
    <div>
      <div className="grid grid-cols-[1fr_1fr_1fr_auto] gap-2 text-xs font-medium text-zinc-500 dark:text-zinc-500">
        <span>{t("Month", "माह")}</span>
        <span>{t("Revenue (Rs.)", "राजस्व (रु.)")}</span>
        <span>{t("Expenses (Rs.)", "व्यय (रु.)")}</span>
        <span />
      </div>
      <div className="mt-1.5 flex flex-col gap-1.5">
        {records.map((r, i) => (
          <div key={i} className="grid grid-cols-[1fr_1fr_1fr_auto] items-center gap-2">
            <input
              className={inputClass}
              value={r.month}
              onChange={(e) => updateRow(i, { month: e.target.value })}
            />
            <input
              type="number"
              min={0}
              className={inputClass}
              value={r.revenue}
              onChange={(e) => updateRow(i, { revenue: Number(e.target.value) })}
            />
            <input
              type="number"
              min={0}
              className={inputClass}
              value={r.expenses}
              onChange={(e) => updateRow(i, { expenses: Number(e.target.value) })}
            />
            <button
              type="button"
              onClick={() => removeRow(i)}
              disabled={records.length <= 1}
              className="rounded-lg px-2 py-1.5 text-xs text-zinc-400 hover:text-red-600 disabled:opacity-30 dark:hover:text-red-400"
              aria-label={t("Remove month", "माह हटाएं")}
            >
              ✕
            </button>
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={addRow}
        className="mt-3 rounded-full border border-zinc-300 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
      >
        + {t("Add month", "माह जोड़ें")}
      </button>
    </div>
  );
}
