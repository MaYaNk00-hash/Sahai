"use client";

import { useMemo, useState } from "react";
import {
  benchmarkExpenseRatio,
  computeBreakEven,
  computeCreditReadiness,
  detectAnomalies,
  forecastCashFlow,
  type BreakEvenInputs,
} from "@/lib/financial-health";
import { estimateSchemeSavings } from "@/lib/scheme-savings";
import type { BusinessProfile, Language, MonthlyFinancialRecord, SchemeMatch } from "@/lib/types";
import Meter from "./Meter";
import MonthlyFinancialsEditor from "./MonthlyFinancialsEditor";
import StatTile from "./StatTile";

const inputClass =
  "w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-sm text-zinc-900 outline-none focus:border-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-100";

function inr(value: number): string {
  return `Rs. ${Math.round(value).toLocaleString("en-IN")}`;
}

function defaultRecords(profile: BusinessProfile): MonthlyFinancialRecord[] {
  const monthlyRevenue = Math.round(profile.annualTurnoverInr / 12) || 50_000;
  const monthlyExpenses = Math.round(monthlyRevenue * 0.65);
  return [
    { month: "M-2", revenue: monthlyRevenue, expenses: monthlyExpenses },
    { month: "M-1", revenue: monthlyRevenue, expenses: monthlyExpenses },
    { month: "M0", revenue: monthlyRevenue, expenses: monthlyExpenses },
  ];
}

const DEFAULT_BREAK_EVEN: BreakEvenInputs = {
  fixedCostsPerMonth: 20_000,
  variableCostPerUnit: 100,
  pricePerUnit: 150,
};

export default function FinancialHealthPanel({
  profile,
  matches,
  language,
}: {
  profile: BusinessProfile;
  matches: SchemeMatch[];
  language: Language;
}) {
  const t = (en: string, hi: string) => (language === "hi" ? hi : en);

  const [records, setRecords] = useState<MonthlyFinancialRecord[]>(() => defaultRecords(profile));
  const [breakEvenInputs, setBreakEvenInputs] = useState<BreakEvenInputs>(DEFAULT_BREAK_EVEN);

  const forecast = useMemo(() => forecastCashFlow(records), [records]);
  const benchmark = useMemo(() => benchmarkExpenseRatio(profile.sector, records), [profile.sector, records]);
  const anomalies = useMemo(() => detectAnomalies(records), [records]);
  const readiness = useMemo(
    () => computeCreditReadiness({ profile, matches, forecast, benchmark, anomalies }),
    [profile, matches, forecast, benchmark, anomalies],
  );
  const breakEven = useMemo(() => computeBreakEven(breakEvenInputs), [breakEvenInputs]);

  const savingsBreakdown = useMemo(() => {
    return matches
      .filter((m) => m.eligible)
      .map((m) => ({ match: m, estimate: estimateSchemeSavings(m.scheme, profile) }))
      .filter((s) => s.estimate.estimatedRupeeValue > 0)
      .sort((a, b) => b.estimate.estimatedRupeeValue - a.estimate.estimatedRupeeValue);
  }, [matches, profile]);

  const moneyLeftTotal = savingsBreakdown.reduce((a, s) => a + s.estimate.estimatedRupeeValue, 0);

  const maxAbsNet = Math.max(1, ...forecast.netByMonth.map((n) => Math.abs(n)));

  const readinessTone = readiness.band === "high" ? "good" : readiness.band === "medium" ? "warning" : "critical";
  const benchmarkTone =
    benchmark.comparison === "better" ? "good" : benchmark.comparison === "worse" ? "warning" : "neutral";

  return (
    <div className="flex flex-col gap-6">
      <p className="text-xs text-zinc-500 dark:text-zinc-500">
        {t(
          "Illustrative, not financial advice — figures below are estimates computed from what you enter, and sector benchmarks are typical industry ranges, not live data from other SahAI users yet.",
          "अनुमानित, वित्तीय सलाह नहीं — नीचे दिए गए आंकड़े आपके द्वारा दर्ज की गई जानकारी से गणना किए गए अनुमान हैं, और क्षेत्र बेंचमार्क विशिष्ट उद्योग सीमाएं हैं, अभी तक अन्य SahAI उपयोगकर्ताओं के लाइव डेटा से नहीं।",
        )}
      </p>

      <section>
        <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          {t("Your recent monthly numbers", "आपके हाल के मासिक आंकड़े")}
        </h3>
        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-500">
          {t(
            "Pre-filled from your turnover as a starting point — edit these to your real numbers for an accurate picture.",
            "आपके टर्नओवर से शुरुआती अनुमान भरे गए हैं — सटीक तस्वीर के लिए इन्हें अपने वास्तविक आंकड़ों में बदलें।",
          )}
        </p>
        <div className="mt-3">
          <MonthlyFinancialsEditor records={records} onChange={setRecords} language={language} />
        </div>
      </section>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <StatTile
          label={t("Money left on the table (est.)", "अनदेखा लाभ (अनुमानित)")}
          value={inr(moneyLeftTotal)}
          sublabel={t(
            `across ${savingsBreakdown.length} eligible scheme(s) this year`,
            `${savingsBreakdown.length} पात्र योजनाओं में इस वर्ष`,
          )}
          tone={moneyLeftTotal > 0 ? "good" : "neutral"}
        />
        <StatTile
          label={t("Projected next month cash flow", "अगले माह अनुमानित नकदी प्रवाह")}
          value={forecast.sufficientData ? inr(forecast.nextMonthEstimate) : t("Add 1 more month", "1 और माह जोड़ें")}
          sublabel={
            forecast.sufficientData
              ? `${t("range", "सीमा")} ${inr(forecast.low)} – ${inr(forecast.high)}`
              : t("Need at least 3 months of data", "कम से कम 3 माह का डेटा चाहिए")
          }
          tone={!forecast.sufficientData ? "neutral" : forecast.nextMonthEstimate >= 0 ? "good" : "critical"}
        />
      </div>

      {forecast.netByMonth.length > 0 && (
        <div>
          <p className="mb-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-500">
            {t("Net cash flow by month (revenue − expenses)", "मासिक शुद्ध नकदी प्रवाह (राजस्व − व्यय)")}
          </p>
          <div className="flex h-16 items-end gap-1">
            {forecast.netByMonth.map((net, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-1">
                <div
                  className={`w-full rounded-t ${net >= 0 ? "bg-emerald-500" : "bg-red-500"}`}
                  style={{ height: `${Math.max(4, (Math.abs(net) / maxAbsNet) * 56)}px` }}
                  title={inr(net)}
                />
                <span className="text-[10px] text-zinc-500 dark:text-zinc-500">{records[i]?.month}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {savingsBreakdown.length > 0 && (
        <section>
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            {t("Where that comes from", "यह कहां से आता है")}
          </h3>
          <ul className="mt-2 flex flex-col gap-1.5 text-sm">
            {savingsBreakdown.map(({ match, estimate }) => (
              <li
                key={match.scheme.id}
                className="flex items-center justify-between rounded-lg border border-zinc-100 px-3 py-2 dark:border-zinc-900"
              >
                <div>
                  <p className="font-medium text-zinc-900 dark:text-zinc-100">{match.scheme.name}</p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-500">{estimate.basis[language]}</p>
                </div>
                <span className="shrink-0 font-semibold text-emerald-700 dark:text-emerald-400">
                  {inr(estimate.estimatedRupeeValue)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div>
          <h3 className="mb-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            {t("Expense ratio vs. sector peers", "व्यय अनुपात बनाम क्षेत्र के साथी")}
          </h3>
          <Meter
            label={t("Your expenses / revenue", "आपका व्यय / राजस्व")}
            valueLabel={benchmark.userRatio != null ? `${Math.round(benchmark.userRatio * 100)}%` : "—"}
            fraction={benchmark.userRatio ?? 0}
            tone={benchmarkTone}
            markerFraction={benchmark.peerAverage}
            markerLabel={t(
              `Typical for ${profile.sector}: ${Math.round(benchmark.peerAverage * 100)}% (marker)`,
              `${profile.sector} के लिए विशिष्ट: ${Math.round(benchmark.peerAverage * 100)}% (मार्कर)`,
            )}
          />
        </div>

        <div>
          <h3 className="mb-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            {t("Credit readiness score", "ऋण तैयारी स्कोर")}
          </h3>
          <Meter
            label={t("Readiness", "तैयारी")}
            valueLabel={`${readiness.score} / 100`}
            fraction={readiness.score / 100}
            tone={readinessTone}
          />
          <ul className="mt-3 flex flex-col gap-1 text-xs">
            {readiness.factors.map((f) => (
              <li
                key={f.label.en}
                className={f.met ? "text-emerald-700 dark:text-emerald-400" : "text-zinc-500 dark:text-zinc-500"}
              >
                {f.met ? "✓" : "○"} {f.label[language]}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section>
        <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          {t("Break-even & pricing helper", "ब्रेक-ईवन और मूल्य निर्धारण सहायक")}
        </h3>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
              {t("Fixed costs / month (Rs.)", "स्थिर लागत / माह (रु.)")}
            </span>
            <input
              type="number"
              min={0}
              className={inputClass}
              value={breakEvenInputs.fixedCostsPerMonth}
              onChange={(e) =>
                setBreakEvenInputs((v) => ({ ...v, fixedCostsPerMonth: Number(e.target.value) }))
              }
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
              {t("Variable cost / unit (Rs.)", "परिवर्तनीय लागत / इकाई (रु.)")}
            </span>
            <input
              type="number"
              min={0}
              className={inputClass}
              value={breakEvenInputs.variableCostPerUnit}
              onChange={(e) =>
                setBreakEvenInputs((v) => ({ ...v, variableCostPerUnit: Number(e.target.value) }))
              }
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
              {t("Price / unit (Rs.)", "मूल्य / इकाई (रु.)")}
            </span>
            <input
              type="number"
              min={0}
              className={inputClass}
              value={breakEvenInputs.pricePerUnit}
              onChange={(e) => setBreakEvenInputs((v) => ({ ...v, pricePerUnit: Number(e.target.value) }))}
            />
          </label>
        </div>

        <div className="mt-3">
          {breakEven.viable ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <StatTile
                label={t("Margin per unit", "प्रति इकाई मार्जिन")}
                value={inr(breakEven.marginPerUnit)}
                tone="neutral"
              />
              <StatTile
                label={t("Break-even units / month", "प्रति माह ब्रेक-ईवन इकाइयां")}
                value={String(breakEven.breakEvenUnits)}
                tone="neutral"
              />
              <StatTile
                label={t("Break-even revenue / month", "प्रति माह ब्रेक-ईवन राजस्व")}
                value={inr(breakEven.breakEvenRevenue ?? 0)}
                tone="neutral"
              />
            </div>
          ) : (
            <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/20 dark:text-red-400">
              {t(
                "Your price doesn't cover the variable cost per unit — you lose money on every sale at these numbers.",
                "आपकी कीमत प्रति इकाई परिवर्तनीय लागत को कवर नहीं करती — इन आंकड़ों पर आप हर बिक्री पर नुकसान उठाते हैं।",
              )}
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
