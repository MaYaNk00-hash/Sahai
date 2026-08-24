import type { ChecklistItem } from "@/lib/types";

export default function RemindersPanel({
  items,
  language,
}: {
  items: ChecklistItem[];
  language: "en" | "hi";
}) {
  if (items.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-zinc-300 p-6 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:text-zinc-500">
        {language === "hi"
          ? "अभी तक कोई रिमाइंडर सेट नहीं किया गया। चेकलिस्ट टैब से \"मुझे याद दिलाएं\" दबाएं।"
          : 'No reminders set yet. Go to the Checklist tab and tap "Remind me before this is due".'}
      </p>
    );
  }

  const nextItem = items.slice().sort((a, b) => a.daysUntilDue - b.daysUntilDue)[0];

  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs text-zinc-500 dark:text-zinc-500">
        {language === "hi"
          ? "डेमो के लिए रिमाइंडर मॉक हैं — प्रोडक्शन में ईमेल/SMS/WhatsApp पर भेजे जाएंगे।"
          : "Reminders are mocked for this demo — production would deliver these via email/SMS/WhatsApp."}
      </p>

      {nextItem && (
        <div>
          <p className="mb-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-500">
            {language === "hi"
              ? "WhatsApp पूर्वावलोकन — अभी लाइव नहीं, केवल यह दिखाने के लिए कि यह कैसा दिखेगा"
              : "WhatsApp preview — not live yet, just showing what this would look like"}
          </p>
          <div className="max-w-sm rounded-2xl bg-[#e7ffdb] p-3 text-sm text-zinc-900 shadow-sm dark:bg-[#0b3d1e] dark:text-zinc-100">
            <p className="font-medium">SahAI</p>
            <p className="mt-1">
              {language === "hi"
                ? `🔔 रिमाइंडर: "${nextItem.title.hi}" की देय तिथि ${nextItem.dueDate} है। अभी SahAI में देखें।`
                : `🔔 Reminder: "${nextItem.title.en}" is due ${nextItem.dueDate}. Check SahAI now.`}
            </p>
            <p className="mt-1 text-right text-[10px] text-zinc-500 dark:text-zinc-400">
              {language === "hi" ? "पूर्वावलोकन" : "preview"} · 9:00 AM
            </p>
          </div>
        </div>
      )}

      {items
        .slice()
        .sort((a, b) => a.daysUntilDue - b.daysUntilDue)
        .map((item) => (
          <div
            key={item.ruleId}
            className="flex items-center justify-between rounded-lg border border-zinc-200 bg-white px-4 py-3 text-sm dark:border-zinc-800 dark:bg-zinc-950"
          >
            <div>
              <p className="font-medium text-zinc-900 dark:text-zinc-100">{item.title[language]}</p>
              <p className="text-xs text-zinc-500 dark:text-zinc-500">
                {language === "hi" ? "देय" : "Due"} {item.dueDate}
              </p>
            </div>
            <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300">
              {language === "hi" ? "रिमाइंडर तय" : "Reminder sent"} ✓
            </span>
          </div>
        ))}
    </div>
  );
}
