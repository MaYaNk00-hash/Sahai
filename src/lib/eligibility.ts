import { explainMatch, explainMatchSimple } from "@/lib/explain";
import type { BusinessProfile, Scheme, SchemeMatch } from "@/lib/types";

const FRESHNESS_WINDOW_DAYS = 180;
const MS_PER_DAY = 1000 * 60 * 60 * 24;

interface Check {
  ok: boolean;
  label: string;
}

/**
 * Deterministic, rule-based eligibility check. This is the "eligibility
 * classifier" from the architecture doc — it alone decides eligibility.
 * The LLM explanation layer (src/lib/explain.ts) only narrates the result.
 */
function inr(value: number): string {
  return `Rs. ${value.toLocaleString("en-IN")}`;
}

/**
 * Each label states the rule AND the applicant's actual value against it
 * ("your turnover of Rs. X is under the Rs. Y limit"), not just the rule in
 * the abstract — so a user can reason about the decision, not just trust it.
 */
function runChecks(profile: BusinessProfile, scheme: Scheme): Check[] {
  const c = scheme.eligibility;
  const checks: Check[] = [];

  if (c.sectors?.length && !c.sectors.includes("All")) {
    const ok = c.sectors.includes(profile.sector);
    checks.push({
      ok,
      label: ok
        ? `Your sector (${profile.sector}) is on the eligible list: ${c.sectors.join(", ")}`
        : `Your sector (${profile.sector}) is not on the eligible list: ${c.sectors.join(", ")}`,
    });
  }
  if (c.enterpriseCategories?.length) {
    const ok = c.enterpriseCategories.includes(profile.enterpriseCategory);
    checks.push({
      ok,
      label: ok
        ? `Your enterprise size (${profile.enterpriseCategory}) qualifies: ${c.enterpriseCategories.join(", ")}`
        : `Your enterprise size (${profile.enterpriseCategory}) is outside the eligible sizes: ${c.enterpriseCategories.join(", ")}`,
    });
  }
  if (c.states?.length) {
    const ok = c.states.includes(profile.state);
    checks.push({
      ok,
      label: ok
        ? `Your state (${profile.state}) is listed for this scheme`
        : `Your state (${profile.state}) is not on the eligible list: ${c.states.join(", ")}`,
    });
  }
  if (c.maxTurnoverInr != null) {
    const ok = profile.annualTurnoverInr <= c.maxTurnoverInr;
    checks.push({
      ok,
      label: `Your turnover (${inr(profile.annualTurnoverInr)}) is ${ok ? "under" : "over"} the ${inr(c.maxTurnoverInr)} limit`,
    });
  }
  if (c.minTurnoverInr != null) {
    const ok = profile.annualTurnoverInr >= c.minTurnoverInr;
    checks.push({
      ok,
      label: `Your turnover (${inr(profile.annualTurnoverInr)}) is ${ok ? "above" : "below"} the required minimum of ${inr(c.minTurnoverInr)}`,
    });
  }
  if (c.maxEmployeeCount != null) {
    const ok = profile.employeeCount <= c.maxEmployeeCount;
    checks.push({
      ok,
      label: `Your employee count (${profile.employeeCount}) is ${ok ? "within" : "over"} the limit of ${c.maxEmployeeCount}`,
    });
  }
  if (c.requiresUdyam) {
    checks.push({
      ok: profile.isUdyamRegistered,
      label: profile.isUdyamRegistered ? "You have Udyam registration, which this scheme requires" : "Udyam registration is required, and your profile says you don't have it",
    });
  }
  if (c.requiresGst) {
    checks.push({
      ok: profile.isGstRegistered,
      label: profile.isGstRegistered ? "You have GST registration, which this scheme requires" : "GST registration is required, and your profile says you don't have it",
    });
  }
  if (c.maxYearsOperating != null) {
    const ok = profile.yearsOperating <= c.maxYearsOperating;
    checks.push({
      ok,
      label: `Your business has been operating ${profile.yearsOperating} year(s); this scheme needs ${c.maxYearsOperating} or fewer`,
    });
  }
  if (c.ownerCategories?.length) {
    const ok = c.ownerCategories.includes(profile.ownerCategory);
    checks.push({
      ok,
      label: ok
        ? `Your owner category (${profile.ownerCategory}) is on the eligible list`
        : `Your owner category (${profile.ownerCategory}) is not on the eligible list: ${c.ownerCategories.join(", ")}`,
    });
  }

  return checks;
}

export function evaluateScheme(
  profile: BusinessProfile,
  scheme: Scheme,
  today: Date = new Date(),
): SchemeMatch {
  const checks = runChecks(profile, scheme);
  const matchedCriteria = checks.filter((c) => c.ok).map((c) => c.label);
  const unmatchedCriteria = checks.filter((c) => !c.ok).map((c) => c.label);
  const eligible = unmatchedCriteria.length === 0;

  const totalChecks = checks.length || 1;
  let confidence = matchedCriteria.length / totalChecks;

  const daysSinceVerified = Math.round(
    (today.getTime() - new Date(scheme.lastVerified).getTime()) / MS_PER_DAY,
  );
  const staleData = daysSinceVerified > FRESHNESS_WINDOW_DAYS;
  if (staleData) confidence = Math.min(confidence, 0.6);
  confidence = Math.round(confidence * 100) / 100;

  const needsCaReview = eligible && (confidence < 0.85 || staleData);

  const base = {
    scheme,
    eligible,
    confidence,
    matchedCriteria,
    unmatchedCriteria,
    needsCaReview,
    staleData,
  };

  return { ...base, explanation: explainMatch(base, profile), simpleExplanation: explainMatchSimple(base) };
}

export function matchAllSchemes(
  profile: BusinessProfile,
  schemes: Scheme[],
  today: Date = new Date(),
): SchemeMatch[] {
  return schemes
    .map((scheme) => evaluateScheme(profile, scheme, today))
    .sort((a, b) => {
      if (a.eligible !== b.eligible) return a.eligible ? -1 : 1;
      return b.confidence - a.confidence;
    });
}
