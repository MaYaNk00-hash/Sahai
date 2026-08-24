"use client";

import { useSyncExternalStore } from "react";
import { getAllFiledSnapshot, getServerFiledSnapshot, subscribeFiled } from "@/lib/compliance-streak";
import type { ChecklistItem, Language } from "@/lib/types";

export default function ComplianceStreakBanner({
  checklist,
  language,
}: {
  checklist: ChecklistItem[];
  language: Language;
}) {
  const filed = useSyncExternalStore(subscribeFiled, getAllFiledSnapshot, getServerFiledSnapshot);
  const t = (en: string, hi: string) => (language === "hi" ? hi : en);

  if (checklist.length === 0) return null;

  const isItemFiled = (item: ChecklistItem) =>
    filed.some((f) => f.ruleId === item.ruleId && f.dueDate === item.dueDate);
  const filedCount = checklist.filter(isItemFiled).length;
  const overdueUnfiled = checklist.filter((item) => item.status === "overdue" && !isItemFiled(item)).length;

  return (
    <div className="flex items-center gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-3 dark:border-zinc-800 dark:bg-zinc-950">
      <span className="text-xl">{filedCount > 0 ? "🔥" : "📋"}</span>
      <div className="text-sm">
        <p className="font-medium text-zinc-900 dark:text-zinc-100">
          {t(
            `${filedCount} of ${checklist.length} obligations marked filed`,
            `${checklist.length} में से ${filedCount} दायित्व दाखिल के रूप में चिह्नित`,
          )}
        </p>
        <p className="text-xs text-zinc-500 dark:text-zinc-500">
          {t(
            "Tracked on this device only — mark items filed in the list below.",
            "केवल इस डिवाइस पर ट्रैक किया गया — नीचे सूची में आइटम को दाखिल के रूप में चिह्नित करें।",
          )}
        </p>
      </div>
      {overdueUnfiled > 0 && (
        <span className="ml-auto rounded-full bg-red-100 px-2.5 py-1 text-xs font-medium text-red-800 dark:bg-red-900/40 dark:text-red-300">
          {t(`${overdueUnfiled} overdue`, `${overdueUnfiled} बकाया`)}
        </span>
      )}
    </div>
  );
}
