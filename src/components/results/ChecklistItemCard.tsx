"use client";

import { useSyncExternalStore } from "react";
import SpeakButton from "@/components/SpeakButton";
import { isFiled, markFiled, subscribeFiled, unmarkFiled } from "@/lib/compliance-streak";
import type { ChecklistItem } from "@/lib/types";

const STATUS_STYLES: Record<ChecklistItem["status"], string> = {
  overdue: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300",
  "due-soon": "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
  upcoming: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
};

const STATUS_LABEL_EN: Record<ChecklistItem["status"], string> = {
  overdue: "Overdue",
  "due-soon": "Due soon",
  upcoming: "Upcoming",
};

const STATUS_LABEL_HI: Record<ChecklistItem["status"], string> = {
  overdue: "समय सीमा बीत गई",
  "due-soon": "जल्द देय",
  upcoming: "आगामी",
};

export default function ChecklistItemCard({
  item,
  language,
  reminderOn,
  onToggleReminder,
}: {
  item: ChecklistItem;
  language: "en" | "hi";
  reminderOn: boolean;
  onToggleReminder: () => void;
}) {
  const filed = useSyncExternalStore(
    subscribeFiled,
    () => isFiled(item.ruleId, item.dueDate),
    () => false,
  );

  function toggleFiled() {
    if (filed) unmarkFiled(item.ruleId, item.dueDate);
    else markFiled(item.ruleId, item.dueDate);
  }

  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="font-semibold text-zinc-900 dark:text-zinc-50">{item.title[language]}</h3>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-500">
            {item.category} · {item.frequency}
          </p>
        </div>
        <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${STATUS_STYLES[item.status]}`}>
          {language === "hi" ? STATUS_LABEL_HI[item.status] : STATUS_LABEL_EN[item.status]}
        </span>
      </div>

      <div className="mt-3 flex items-start gap-2">
        <p className="text-sm text-zinc-700 dark:text-zinc-300">{item.description[language]}</p>
        <SpeakButton text={item.description[language]} language={language} />
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-500">
        <span>
          {language === "hi" ? "देय तिथि" : "Due"}: {item.dueDate} (
          {item.daysUntilDue >= 0
            ? `${item.daysUntilDue} ${language === "hi" ? "दिन शेष" : "days left"}`
            : `${Math.abs(item.daysUntilDue)} ${language === "hi" ? "दिन देर" : "days overdue"}`}
          )
        </span>
        <span>
          {language === "hi" ? "जुर्माना" : "Penalty"}: {item.penalty}
        </span>
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 pt-2 text-xs text-zinc-400 dark:border-zinc-900 dark:text-zinc-600">
        <span>
          {language === "hi" ? "कानूनी आधार" : "Legal basis"}: {item.legalBasis}
        </span>
        <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer" className="font-medium underline">
          {language === "hi" ? "स्रोत देखें" : "View source"} →
        </a>
      </div>

      <div className="mt-4 flex gap-2">
        <button
          type="button"
          onClick={onToggleReminder}
          className={`flex-1 rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
            reminderOn
              ? "border-emerald-600 bg-emerald-50 text-emerald-700 dark:border-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400"
              : "border-zinc-300 text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
          }`}
        >
          {reminderOn
            ? language === "hi" ? "✓ रिमाइंडर सेट है" : "✓ Reminder scheduled"
            : language === "hi" ? "मुझे याद दिलाएं" : "Remind me before this is due"}
        </button>
        <button
          type="button"
          onClick={toggleFiled}
          className={`flex-1 rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
            filed
              ? "border-emerald-600 bg-emerald-50 text-emerald-700 dark:border-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400"
              : "border-zinc-300 text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
          }`}
        >
          {filed
            ? language === "hi" ? "✓ दाखिल किया गया" : "✓ Marked filed"
            : language === "hi" ? "दाखिल के रूप में चिह्नित करें" : "Mark as filed"}
        </button>
      </div>
    </div>
  );
}
