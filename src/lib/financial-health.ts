import { SECTOR_BENCHMARKS } from "@/lib/seed-data/sector-benchmarks";
import type { BusinessProfile, MonthlyFinancialRecord, Sector, SchemeMatch } from "@/lib/types";

const MIN_MONTHS_FOR_FORECAST = 3;
const ANOMALY_Z_THRESHOLD = 1.5;

export interface CashFlowForecast {
  sufficientData: boolean;
  netByMonth: number[];
  trendPerMonth: number;
  nextMonthEstimate: number;
  low: number;
  high: number;
}

/**
 * Simple linear-regression trend over entered monthly net cash flow
 * (revenue - expenses), with a residual-based confidence range rather than
 * a single point estimate — per the plan's risk mitigation: "show a
 * confidence range, not a single number; base on minimum data history
 * before showing at all."
 */
export function forecastCashFlow(records: MonthlyFinancialRecord[]): CashFlowForecast {
  const nets = records.map((r) => r.revenue - r.expenses);

  if (nets.length < MIN_MONTHS_FOR_FORECAST) {
    return { sufficientData: false, netByMonth: nets, trendPerMonth: 0, nextMonthEstimate: 0, low: 0, high: 0 };
  }

  const n = nets.length;
  const xs = nets.map((_, i) => i);
  const xMean = xs.reduce((a, b) => a + b, 0) / n;
  const yMean = nets.reduce((a, b) => a + b, 0) / n;

  let num = 0;
  let den = 0;
  for (let i = 0; i < n; i++) {
    num += (xs[i] - xMean) * (nets[i] - yMean);
    den += (xs[i] - xMean) ** 2;
  }
  const slope = den === 0 ? 0 : num / den;
  const intercept = yMean - slope * xMean;

  const nextX = n;
  const pointEstimate = intercept + slope * nextX;

  const residuals = nets.map((y, i) => y - (intercept + slope * xs[i]));
  const variance = residuals.reduce((a, b) => a + b * b, 0) / n;
  const stdev = Math.sqrt(variance);

  return {
    sufficientData: true,
    netByMonth: nets,
    trendPerMonth: Math.round(slope),
    nextMonthEstimate: Math.round(pointEstimate),
    low: Math.round(pointEstimate - stdev),
    high: Math.round(pointEstimate + stdev),
  };
}

export interface BreakEvenInputs {
  fixedCostsPerMonth: number;
  variableCostPerUnit: number;
  pricePerUnit: number;
}

export interface BreakEvenResult {
  viable: boolean;
  marginPerUnit: number;
  breakEvenUnits: number | null;
  breakEvenRevenue: number | null;
}

export function computeBreakEven(inputs: BreakEvenInputs): BreakEvenResult {
  const marginPerUnit = inputs.pricePerUnit - inputs.variableCostPerUnit;
  if (marginPerUnit <= 0) {
    return { viable: false, marginPerUnit, breakEvenUnits: null, breakEvenRevenue: null };
  }
  const breakEvenUnits = Math.ceil(inputs.fixedCostsPerMonth / marginPerUnit);
  return {
    viable: true,
    marginPerUnit,
    breakEvenUnits,
    breakEvenRevenue: breakEvenUnits * inputs.pricePerUnit,
  };
}

export interface BenchmarkResult {
  userRatio: number | null;
  peerAverage: number;
  peerLow: number;
  peerHigh: number;
  comparison: "better" | "typical" | "worse" | "unknown";
}

export function benchmarkExpenseRatio(sector: Sector, records: MonthlyFinancialRecord[]): BenchmarkResult {
  const benchmark = SECTOR_BENCHMARKS[sector] ?? SECTOR_BENCHMARKS.All;
  const withRevenue = records.filter((r) => r.revenue > 0);

  if (withRevenue.length === 0) {
    return {
      userRatio: null,
      peerAverage: benchmark.avgExpenseRatio,
      peerLow: benchmark.p25,
      peerHigh: benchmark.p75,
      comparison: "unknown",
    };
  }

  const totalRevenue = withRevenue.reduce((a, r) => a + r.revenue, 0);
  const totalExpenses = withRevenue.reduce((a, r) => a + r.expenses, 0);
  const userRatio = totalExpenses / totalRevenue;

  let comparison: BenchmarkResult["comparison"] = "typical";
  if (userRatio < benchmark.p25) comparison = "better";
  else if (userRatio > benchmark.p75) comparison = "worse";

  return { userRatio, peerAverage: benchmark.avgExpenseRatio, peerLow: benchmark.p25, peerHigh: benchmark.p75, comparison };
}

export interface AnomalyResult {
  anomalousMonths: string[];
}

/** Lightweight z-score outlier check standing in for the plan's Isolation Forest anomaly detector. */
export function detectAnomalies(records: MonthlyFinancialRecord[]): AnomalyResult {
  const nets = records.map((r) => r.revenue - r.expenses);
  if (nets.length < MIN_MONTHS_FOR_FORECAST) return { anomalousMonths: [] };

  const mean = nets.reduce((a, b) => a + b, 0) / nets.length;
  const stdev = Math.sqrt(nets.reduce((a, b) => a + (b - mean) ** 2, 0) / nets.length);
  if (stdev === 0) return { anomalousMonths: [] };

  const anomalousMonths: string[] = [];
  records.forEach((r, i) => {
    if (Math.abs((nets[i] - mean) / stdev) > ANOMALY_Z_THRESHOLD) anomalousMonths.push(r.month);
  });
  return { anomalousMonths };
}

export interface CreditReadinessFactor {
  label: { en: string; hi: string };
  met: boolean;
}

export interface CreditReadinessResult {
  score: number;
  band: "low" | "medium" | "high";
  factors: CreditReadinessFactor[];
}

/**
 * Weighted, fully deterministic readiness score — per the architecture's
 * key rule, no LLM is involved in producing this number.
 */
export function computeCreditReadiness({
  profile,
  matches,
  forecast,
  benchmark,
  anomalies,
}: {
  profile: BusinessProfile;
  matches: SchemeMatch[];
  forecast: CashFlowForecast;
  benchmark: BenchmarkResult;
  anomalies: AnomalyResult;
}): CreditReadinessResult {
  const weightedFactors: (CreditReadinessFactor & { weight: number })[] = [
    { label: { en: "Udyam registered", hi: "उद्यम पंजीकृत" }, met: profile.isUdyamRegistered, weight: 15 },
    { label: { en: "GST registered", hi: "GST पंजीकृत" }, met: profile.isGstRegistered, weight: 15 },
    { label: { en: "Operating 1+ years", hi: "1+ वर्ष से संचालित" }, met: profile.yearsOperating >= 1, weight: 15 },
    {
      label: { en: "Eligible for at least one scheme", hi: "कम से कम एक योजना के लिए पात्र" },
      met: matches.some((m) => m.eligible),
      weight: 10,
    },
    {
      label: { en: "Positive or stable cash flow trend", hi: "सकारात्मक या स्थिर नकदी प्रवाह रुझान" },
      met: forecast.sufficientData && forecast.trendPerMonth >= 0,
      weight: 20,
    },
    {
      label: { en: "Expenses in line with sector peers", hi: "खर्च क्षेत्र के साथियों के अनुरूप" },
      met: benchmark.comparison === "better" || benchmark.comparison === "typical",
      weight: 15,
    },
    {
      label: { en: "No unusual monthly swings", hi: "कोई असामान्य मासिक उतार-चढ़ाव नहीं" },
      met: anomalies.anomalousMonths.length === 0,
      weight: 10,
    },
  ];

  const totalWeight = weightedFactors.reduce((a, f) => a + f.weight, 0);
  const earned = weightedFactors.filter((f) => f.met).reduce((a, f) => a + f.weight, 0);
  const score = Math.round((earned / totalWeight) * 100);
  const band: CreditReadinessResult["band"] = score >= 70 ? "high" : score >= 40 ? "medium" : "low";

  return { score, band, factors: weightedFactors.map(({ label, met }) => ({ label, met })) };
}
