import type { Language } from "@/lib/types";

/** The on-screen version of the privacy claim — not just buried in a policy page. */
export default function DataResidencyNotice({ language = "en" }: { language?: Language }) {
  const t = (en: string, hi: string) => (language === "hi" ? hi : en);

  return (
    <div className="flex items-start gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/40 dark:text-zinc-400">
      <span aria-hidden>🔒</span>
      <span>
        {t(
          "Your business data is encrypted and stored only on this device. We never store it on our servers.",
          "आपका व्यवसाय डेटा एन्क्रिप्ट किया गया है और केवल इस डिवाइस पर संग्रहीत है। हम इसे कभी भी अपने सर्वर पर संग्रहीत नहीं करते।",
        )}
      </span>
    </div>
  );
}
