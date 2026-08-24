"use client";

import Link from "next/link";
import { useState } from "react";
import DataResidencyNotice from "@/components/DataResidencyNotice";
import HumanEscalation from "@/components/HumanEscalation";
import type { FeedbackStats } from "@/lib/db";
import type { BusinessProfile, ChecklistItem, Language, SchemeMatch } from "@/lib/types";
import ChecklistItemCard from "./ChecklistItemCard";
import ComplianceStreakBanner from "./ComplianceStreakBanner";
import FinancialHealthPanel from "./financial/FinancialHealthPanel";
import RemindersPanel from "./RemindersPanel";
import SchemeCard from "./SchemeCard";

type Tab = "schemes" | "checklist" | "financial" | "reminders";

interface KnowledgeBaseInfo {
  source: "crawler" | "seed";
  lastCrawled?: string;
  schemeCount: number;
}

export default function ResultsView({
  profile,
  checklist,
  matches,
  knowledgeBase,
  feedbackStats,
}: {
  profile: BusinessProfile;
  checklist: ChecklistItem[];
  matches: SchemeMatch[];
  knowledgeBase: KnowledgeBaseInfo;
  feedbackStats: Record<string, FeedbackStats>;
}) {
  const [language, setLanguage] = useState<Language>(profile.language ?? "en");
  const [tab, setTab] = useState<Tab>("schemes");
  const [reminderIds, setReminderIds] = useState<Set<string>>(new Set());
  const [simplified, setSimplified] = useState(false);

  const eligibleMatches = matches.filter((m) => m.eligible);
  const otherMatches = matches.filter((m) => !m.eligible);
  const remindedItems = checklist.filter((item) => reminderIds.has(item.ruleId));

  function toggleReminder(ruleId: string) {
    setReminderIds((prev) => {
      const next = new Set(prev);
      if (next.has(ruleId)) next.delete(ruleId);
      else next.add(ruleId);
      return next;
    });
  }

  const t = (en: string, hi: string) => (language === "hi" ? hi : en);

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-6 py-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
            {profile.businessName}
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-500">
            {t("Knowledge base", "ज्ञान आधार")}: {knowledgeBase.schemeCount} {t("schemes", "योजनाएं")} ·{" "}
            {knowledgeBase.source === "crawler" && knowledgeBase.lastCrawled
              ? `${t("crawled", "क्रॉल किया गया")} ${new Date(knowledgeBase.lastCrawled).toLocaleDateString("en-IN")}`
              : t("seed dataset", "मूल डेटासेट")}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setSimplified((v) => !v)}
            className={`rounded-full border px-3 py-1 text-xs font-medium ${
              simplified
                ? "border-emerald-600 bg-emerald-50 text-emerald-700 dark:border-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400"
                : "border-zinc-300 text-zinc-600 dark:border-zinc-700 dark:text-zinc-400"
            }`}
          >
            {t("Explain like I'm new to this", "मुझे नए तरीके से समझाएं")}
          </button>
          <div className="flex gap-1 rounded-full border border-zinc-300 p-1 dark:border-zinc-700">
            <button
              onClick={() => setLanguage("en")}
              className={`rounded-full px-3 py-1 text-xs font-medium ${
                language === "en" ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900" : "text-zinc-600 dark:text-zinc-400"
              }`}
            >
              English
            </button>
            <button
              onClick={() => setLanguage("hi")}
              className={`rounded-full px-3 py-1 text-xs font-medium ${
                language === "hi" ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900" : "text-zinc-600 dark:text-zinc-400"
              }`}
            >
              हिन्दी
            </button>
          </div>
        </div>
      </div>

      <DataResidencyNotice language={language} />

      <nav className="flex gap-2 border-b border-zinc-200 dark:border-zinc-800">
        <TabButton active={tab === "schemes"} onClick={() => setTab("schemes")}>
          {t("Schemes", "योजनाएं")} ({eligibleMatches.length})
        </TabButton>
        <TabButton active={tab === "checklist"} onClick={() => setTab("checklist")}>
          {t("Checklist", "चेकलिस्ट")} ({checklist.length})
        </TabButton>
        <TabButton active={tab === "financial"} onClick={() => setTab("financial")}>
          {t("Financial Health", "वित्तीय स्वास्थ्य")}
        </TabButton>
        <TabButton active={tab === "reminders"} onClick={() => setTab("reminders")}>
          {t("Reminders", "रिमाइंडर")} ({remindedItems.length})
        </TabButton>
      </nav>

      {tab === "schemes" && (
        <div className="flex flex-col gap-4">
          {eligibleMatches.length === 0 && (
            <p className="text-sm text-zinc-500 dark:text-zinc-500">
              {t("No scheme matches yet — try adjusting your profile.", "अभी कोई योजना मेल नहीं खाती — अपनी प्रोफ़ाइल समायोजित करें।")}
            </p>
          )}
          {eligibleMatches.map((m) => (
            <SchemeCard
              key={m.scheme.id}
              match={m}
              language={language}
              simplified={simplified}
              feedbackStats={feedbackStats[m.scheme.id] ?? { total: 0, correctCount: 0 }}
            />
          ))}
          {otherMatches.length > 0 && (
            <details className="mt-2">
              <summary className="cursor-pointer text-sm font-medium text-zinc-600 dark:text-zinc-400">
                {t(`Show ${otherMatches.length} schemes you don't currently qualify for`, `${otherMatches.length} योजनाएं दिखाएं जिनके लिए आप अभी पात्र नहीं हैं`)}
              </summary>
              <div className="mt-3 flex flex-col gap-4">
                {otherMatches.map((m) => (
                  <SchemeCard
                    key={m.scheme.id}
                    match={m}
                    language={language}
                    simplified={simplified}
                    feedbackStats={feedbackStats[m.scheme.id] ?? { total: 0, correctCount: 0 }}
                  />
                ))}
              </div>
            </details>
          )}
        </div>
      )}

      {tab === "checklist" && (
        <div className="flex flex-col gap-4">
          <ComplianceStreakBanner checklist={checklist} language={language} />
          {checklist.length === 0 && (
            <p className="text-sm text-zinc-500 dark:text-zinc-500">
              {t("No compliance obligations detected for this profile.", "इस प्रोफ़ाइल के लिए कोई अनुपालन दायित्व नहीं मिला।")}
            </p>
          )}
          {checklist.map((item) => (
            <ChecklistItemCard
              key={item.ruleId}
              item={item}
              language={language}
              reminderOn={reminderIds.has(item.ruleId)}
              onToggleReminder={() => toggleReminder(item.ruleId)}
            />
          ))}
        </div>
      )}

      {tab === "financial" && (
        <FinancialHealthPanel profile={profile} matches={matches} language={language} />
      )}

      {tab === "reminders" && <RemindersPanel items={remindedItems} language={language} />}

      <HumanEscalation language={language} />

      <p className="text-center text-xs text-zinc-400 dark:text-zinc-600">
        {t(
          "SahAI is not a CA replacement. Confirm scheme eligibility and filing details with a professional before acting.",
          "SahAI CA का विकल्प नहीं है। कार्रवाई से पहले किसी पेशेवर से योजना पात्रता और फाइलिंग विवरण की पुष्टि करें।",
        )}{" "}
        <Link href={profile.id ? `/privacy?id=${profile.id}` : "/privacy"} className="underline">
          {t("How we handle your data", "हम आपका डेटा कैसे संभालते हैं")}
        </Link>
      </p>
    </div>
  );
}

function TabButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`-mb-px border-b-2 px-3 py-2 text-sm font-medium transition-colors ${
        active
          ? "border-zinc-900 text-zinc-900 dark:border-zinc-100 dark:text-zinc-100"
          : "border-transparent text-zinc-500 hover:text-zinc-700 dark:text-zinc-500 dark:hover:text-zinc-300"
      }`}
    >
      {children}
    </button>
  );
}
