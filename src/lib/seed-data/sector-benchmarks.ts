import type { Sector } from "@/lib/types";

export interface SectorBenchmark {
  /** Expense as a fraction of revenue, e.g. 0.65 = spends 65% of revenue. */
  avgExpenseRatio: number;
  p25: number;
  p75: number;
}

/**
 * Illustrative, industry-typical expense-ratio benchmarks by sector.
 *
 * These are NOT drawn from live cross-business data yet — SahAI doesn't have
 * a real user base to aggregate. They stand in for the "peer benchmarking"
 * feature so the dashboard is honest about being illustrative (matches the
 * plan's Section 6 positioning) while the comparison logic itself is real
 * and ready to point at an actual aggregated dataset later.
 */
export const SECTOR_BENCHMARKS: Record<Sector, SectorBenchmark> = {
  Manufacturing: { avgExpenseRatio: 0.68, p25: 0.6, p75: 0.75 },
  Services: { avgExpenseRatio: 0.55, p25: 0.45, p75: 0.65 },
  Trading: { avgExpenseRatio: 0.82, p25: 0.75, p75: 0.88 },
  Agriculture: { avgExpenseRatio: 0.7, p25: 0.6, p75: 0.8 },
  All: { avgExpenseRatio: 0.65, p25: 0.55, p75: 0.75 },
};
