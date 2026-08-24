import type { BusinessProfile, Scheme } from "@/lib/types";

export interface SchemeSavingsEstimate {
  estimatedRupeeValue: number;
  basis: { en: string; hi: string };
}

/**
 * Converts a scheme match into an illustrative rupee value ("Scheme Savings
 * Calculator" / "Money Left on the Table", plan Section 6). These are rough,
 * clearly-labeled approximations derived from the scheme's published benefit
 * rate applied to a reasonable assumed base (turnover, loan size) — not a
 * quote, and never treated as one in the UI.
 */
export function estimateSchemeSavings(scheme: Scheme, profile: BusinessProfile): SchemeSavingsEstimate {
  switch (scheme.id) {
    case "gst-composition": {
      const value = Math.round(profile.annualTurnoverInr * 0.01);
      return {
        estimatedRupeeValue: value,
        basis: {
          en: "~1% of annual turnover in simplified tax + compliance savings (illustrative)",
          hi: "वार्षिक टर्नओवर का ~1% सरलीकृत कर + अनुपालन बचत (अनुमानित)",
        },
      };
    }
    case "interest-subvention": {
      const assumedLoan = Math.min(profile.annualTurnoverInr * 0.3, 5_000_000);
      return {
        estimatedRupeeValue: Math.round(assumedLoan * 0.02),
        basis: {
          en: "2% interest subvention on an assumed export credit line",
          hi: "एक अनुमानित निर्यात ऋण पर 2% ब्याज सहायता",
        },
      };
    }
    case "clcss": {
      const assumedMachineryLoan = Math.min(profile.annualTurnoverInr * 0.5, 10_000_000);
      return {
        estimatedRupeeValue: Math.round(assumedMachineryLoan * 0.15),
        basis: {
          en: "15% capital subsidy on an assumed machinery loan",
          hi: "एक अनुमानित मशीनरी ऋण पर 15% पूंजी सब्सिडी",
        },
      };
    }
    case "zed-certification": {
      const assumedCertCost = 100_000;
      return {
        estimatedRupeeValue: Math.round(assumedCertCost * 0.6),
        basis: {
          en: "~60% subsidy on an assumed Rs. 1 lakh certification cost",
          hi: "अनुमानित 1 लाख रुपये प्रमाणन लागत पर ~60% सब्सिडी",
        },
      };
    }
    case "pmegp": {
      const assumedProjectCost = Math.min(Math.max(profile.annualTurnoverInr, 500_000), 2_500_000);
      return {
        estimatedRupeeValue: Math.round(assumedProjectCost * 0.25),
        basis: {
          en: "~25% average subsidy on an assumed project cost",
          hi: "एक अनुमानित परियोजना लागत पर ~25% औसत सब्सिडी",
        },
      };
    }
    default:
      return {
        estimatedRupeeValue: 0,
        basis: {
          en: "Value depends on loan amount — see official source for details",
          hi: "मूल्य ऋण राशि पर निर्भर करता है — विवरण के लिए आधिकारिक स्रोत देखें",
        },
      };
  }
}
