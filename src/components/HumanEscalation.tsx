"use client";

import { useState } from "react";
import type { Language } from "@/lib/types";

/**
 * A visible "talk to a real person" path. We deliberately don't print a
 * specific helpline phone number here — we can't verify one precisely
 * enough to put it in front of users as fact, and a wrong number would
 * actively mislead someone relying on it. Instead we link to the real,
 * well-known official MSME support portals, plus a mocked CA-callback
 * request consistent with how reminders are mocked elsewhere in the app.
 */
export default function HumanEscalation({ language }: { language: Language }) {
  const [requested, setRequested] = useState(false);
  const t = (en: string, hi: string) => (language === "hi" ? hi : en);

  return (
    <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900/40">
      <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
        {t("Not sure? Talk to a real person.", "पक्का नहीं? किसी असली व्यक्ति से बात करें।")}
      </p>
      <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-500">
        {t(
          "SahAI's answers are estimates, not final decisions. These are real, official places to get human help.",
          "SahAI के जवाब अनुमान हैं, अंतिम निर्णय नहीं। मानव सहायता पाने के लिए ये वास्तविक, आधिकारिक स्थान हैं।",
        )}
      </p>
      <div className="mt-3 flex flex-wrap gap-2 text-xs">
        <a
          href="https://champions.gov.in/"
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full border border-zinc-300 px-3 py-1.5 font-medium text-zinc-700 hover:bg-white dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
        >
          {t("CHAMPIONS (official MSME grievance & support portal)", "CHAMPIONS (आधिकारिक MSME शिकायत व सहायता पोर्टल)")} →
        </a>
        <a
          href="https://udyamregistration.gov.in/"
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full border border-zinc-300 px-3 py-1.5 font-medium text-zinc-700 hover:bg-white dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
        >
          {t("Udyam Registration portal", "उद्यम पंजीकरण पोर्टल")} →
        </a>
        <button
          type="button"
          onClick={() => setRequested(true)}
          disabled={requested}
          className={`rounded-full px-3 py-1.5 font-medium ${
            requested
              ? "border border-emerald-600 bg-emerald-50 text-emerald-700 dark:border-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400"
              : "border border-zinc-300 text-zinc-700 hover:bg-white dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
          }`}
        >
          {requested
            ? t("✓ Callback requested (demo)", "✓ कॉलबैक का अनुरोध किया गया (डेमो)")
            : t("Request a CA callback (demo)", "CA कॉलबैक का अनुरोध करें (डेमो)")}
        </button>
      </div>
    </div>
  );
}
