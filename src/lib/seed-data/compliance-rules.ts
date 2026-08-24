import type { BusinessProfile, ComplianceCategory } from "@/lib/types";

export interface ComplianceRule {
  id: string;
  title: { en: string; hi: string };
  category: ComplianceCategory;
  description: { en: string; hi: string };
  frequency: "monthly" | "quarterly" | "annual" | "one-time";
  penalty: string;
  /** Statutory basis, shown so a skeptical user can verify this isn't invented. */
  legalBasis: string;
  sourceUrl: string;
  appliesTo: (profile: BusinessProfile) => boolean;
  /** Given "today", return the next due date for this obligation. */
  nextDueDate: (today: Date) => Date;
}

function nextMonthlyDate(today: Date, day: number): Date {
  const d = new Date(today.getFullYear(), today.getMonth(), day);
  if (d < today) d.setMonth(d.getMonth() + 1);
  return d;
}

function nextQuarterlyDate(today: Date, dayOfMonthAfterQuarter: number): Date {
  const quarterEndMonths = [2, 5, 8, 11]; // Mar, Jun, Sep, Dec (0-indexed)
  for (const qm of quarterEndMonths) {
    const due = new Date(today.getFullYear(), qm + 1, dayOfMonthAfterQuarter);
    if (due >= today) return due;
  }
  return new Date(today.getFullYear() + 1, quarterEndMonths[0] + 1, dayOfMonthAfterQuarter);
}

function nextAnnualDate(today: Date, month: number, day: number): Date {
  const d = new Date(today.getFullYear(), month, day);
  if (d < today) d.setFullYear(d.getFullYear() + 1);
  return d;
}

export const COMPLIANCE_RULES: ComplianceRule[] = [
  {
    id: "gstr-3b",
    title: { en: "File GSTR-3B (monthly summary return)", hi: "GSTR-3B भरें (मासिक सारांश रिटर्न)" },
    category: "GST",
    description: {
      en: "A summary of sales, purchases, and tax owed, filed every month by regular GST taxpayers.",
      hi: "नियमित GST करदाताओं द्वारा हर महीने भरी जाने वाली बिक्री, खरीद और बकाया गया टैक्स का सारांश।",
    },
    frequency: "monthly",
    penalty: "Late fee of Rs. 50/day (Rs. 20/day for nil returns) plus interest on unpaid tax.",
    legalBasis: "CGST Act 2017, Section 39; CGST Rules 2017, Rule 61",
    sourceUrl: "https://www.gst.gov.in/",
    appliesTo: (p) => p.isGstRegistered && p.gstScheme === "regular",
    nextDueDate: (today) => nextMonthlyDate(today, 20),
  },
  {
    id: "gstr-1",
    title: { en: "File GSTR-1 (outward supplies return)", hi: "GSTR-1 भरें (बिक्री विवरण रिटर्न)" },
    category: "GST",
    description: {
      en: "A detailed, invoice-wise record of everything you sold, filed monthly by regular taxpayers above the QRMP turnover limit.",
      hi: "आपकी सभी बिक्री का चालान-वार विवरण, जो QRMP सीमा से अधिक टर्नओवर वाले करदाताओं को मासिक रूप से भरना होता है।",
    },
    frequency: "monthly",
    penalty: "Late fee of Rs. 50/day (Rs. 20/day for nil returns).",
    legalBasis: "CGST Act 2017, Section 37; CGST Rules 2017, Rule 59",
    sourceUrl: "https://www.gst.gov.in/",
    appliesTo: (p) => p.isGstRegistered && p.gstScheme === "regular" && p.annualTurnoverInr > 5_00_00_000,
    nextDueDate: (today) => nextMonthlyDate(today, 11),
  },
  {
    id: "cmp-08",
    title: { en: "File CMP-08 (composition scheme quarterly statement)", hi: "CMP-08 भरें (कंपोज़िशन स्कीम त्रैमासिक विवरण)" },
    category: "GST",
    description: {
      en: "A quarterly, self-assessed tax payment statement for businesses on the GST Composition Scheme.",
      hi: "GST कंपोज़िशन स्कीम वाले व्यवसायों के लिए त्रैमासिक स्व-निर्धारित कर भुगतान विवरण।",
    },
    frequency: "quarterly",
    penalty: "Late fee of Rs. 50/day plus interest at 18% p.a. on unpaid tax.",
    legalBasis: "CGST Rules 2017, Rule 62",
    sourceUrl: "https://www.gst.gov.in/",
    appliesTo: (p) => p.isGstRegistered && p.gstScheme === "composition",
    nextDueDate: (today) => nextQuarterlyDate(today, 18),
  },
  {
    id: "gstr-4",
    title: { en: "File GSTR-4 (composition scheme annual return)", hi: "GSTR-4 भरें (कंपोज़िशन स्कीम वार्षिक रिटर्न)" },
    category: "GST",
    description: {
      en: "The annual return summarising all four quarters for composition scheme taxpayers.",
      hi: "कंपोज़िशन स्कीम करदाताओं के लिए सभी चार तिमाहियों का सारांश देने वाला वार्षिक रिटर्न।",
    },
    frequency: "annual",
    penalty: "Late fee of Rs. 50/day, capped at 0.5% of turnover.",
    legalBasis: "CGST Act 2017, Section 39(2); CGST Rules 2017, Rule 62",
    sourceUrl: "https://www.gst.gov.in/",
    appliesTo: (p) => p.isGstRegistered && p.gstScheme === "composition",
    nextDueDate: (today) => nextAnnualDate(today, 3, 30), // 30 April
  },
  {
    id: "gstr-9",
    title: { en: "File GSTR-9 (annual return)", hi: "GSTR-9 भरें (वार्षिक रिटर्न)" },
    category: "GST",
    description: {
      en: "A consolidated annual GST return required for regular taxpayers above the turnover threshold.",
      hi: "टर्नोवर सीमा से अधिक वाले नियमित करदाताओं के लिए आवश्यक समेकित वार्षिक GST रिटर्न।",
    },
    frequency: "annual",
    penalty: "Late fee of Rs. 200/day (Rs. 100 each under CGST & SGST), capped at 0.5% of turnover.",
    legalBasis: "CGST Act 2017, Section 44; CGST Rules 2017, Rule 80",
    sourceUrl: "https://www.gst.gov.in/",
    appliesTo: (p) => p.isGstRegistered && p.gstScheme === "regular" && p.annualTurnoverInr > 2_00_00_000,
    nextDueDate: (today) => nextAnnualDate(today, 11, 31), // 31 Dec
  },
  {
    id: "itr-filing",
    title: { en: "File Income Tax Return (ITR)", hi: "आयकर रिटर्न (ITR) भरें" },
    category: "Income Tax",
    description: {
      en: "Annual filing of business income with the Income Tax Department.",
      hi: "आयकर विभाग के पास व्यापार की आय का वार्षिक विवरण।",
    },
    frequency: "annual",
    penalty: "Late filing fee up to Rs. 5,000 plus interest on unpaid tax.",
    legalBasis: "Income-tax Act 1961, Section 139",
    sourceUrl: "https://www.incometax.gov.in/",
    appliesTo: () => true,
    nextDueDate: (today) => nextAnnualDate(today, 6, 31), // 31 July
  },
  {
    id: "tax-audit",
    title: { en: "Complete Tax Audit (Section 44AB)", hi: "टैक्स ऑडिट पूरा करें (धारा 44AB)" },
    category: "Income Tax",
    description: {
      en: "A mandatory audit of accounts by a Chartered Accountant for businesses above the turnover threshold.",
      hi: "टर्नोवर सीमा से अधिक व्यवसायों के लिए सी.ए. द्वारा खातों का अनिवार्य ऑडिट।",
    },
    frequency: "annual",
    penalty: "Penalty of 0.5% of turnover, up to Rs. 1,50,000.",
    legalBasis: "Income-tax Act 1961, Section 44AB",
    sourceUrl: "https://www.incometax.gov.in/",
    appliesTo: (p) => p.annualTurnoverInr > 1_00_00_000,
    nextDueDate: (today) => nextAnnualDate(today, 8, 30), // 30 Sept
  },
  {
    id: "pf-return",
    title: { en: "File EPF monthly return & pay contribution", hi: "EPF मासिक रिटर्न भरें और अंशदान करें" },
    category: "Labor",
    description: {
      en: "Provident fund contributions and returns are mandatory once an establishment has 20 or more employees.",
      hi: "20 या अधिक कर्मचारियों वाले संस्थान के लिए भविष्य निधि अंशदान और रिटर्न अनिवार्य हैं।",
    },
    frequency: "monthly",
    penalty: "Interest at 12% p.a. plus damages up to 25% of the due amount.",
    legalBasis: "Employees' Provident Funds & Misc. Provisions Act 1952",
    sourceUrl: "https://www.epfindia.gov.in/",
    appliesTo: (p) => p.employeeCount >= 20,
    nextDueDate: (today) => nextMonthlyDate(today, 15),
  },
  {
    id: "esi-return",
    title: { en: "File ESI monthly contribution", hi: "ESI मासिक अंशदान भरें" },
    category: "Labor",
    description: {
      en: "Employees' State Insurance contributions are mandatory once an establishment has 10 or more employees.",
      hi: "10 या अधिक कर्मचारियों वाले संस्थान के लिए ESI अंशदान अनिवार्य है।",
    },
    frequency: "monthly",
    penalty: "Interest at 12% p.a. on delayed contribution.",
    legalBasis: "Employees' State Insurance Act 1948",
    sourceUrl: "https://www.esic.gov.in/",
    appliesTo: (p) => p.employeeCount >= 10,
    nextDueDate: (today) => nextMonthlyDate(today, 15),
  },
  {
    id: "shops-establishment",
    title: { en: "Renew Shops & Establishment Registration", hi: "दुकान व स्थापना पंजीकरण नवीनीकरण करें" },
    category: "Shops & Establishment",
    description: {
      en: "State-level registration for any business premises, typically renewed annually or periodically depending on state rules.",
      hi: "राज्य के नियमों के अनुसार किसी भी व्यापार परिसर के लिए राज्य-स्तरीय पंजीकरण, आमतौर पर हर साल नवीनीकृत।",
    },
    frequency: "annual",
    penalty: "Varies by state; typically a fine plus late renewal fee.",
    legalBasis: "State Shops & Establishments Act (varies by state)",
    sourceUrl: "https://labour.gov.in/",
    appliesTo: () => true,
    nextDueDate: (today) => nextAnnualDate(today, 11, 31), // 31 Dec
  },
  {
    id: "tds-return",
    title: { en: "File TDS Return (Form 24Q/26Q)", hi: "TDS रिटर्न भरें (फॉर्म 24Q/26Q)" },
    category: "Income Tax",
    description: {
      en: "Quarterly return for tax deducted at source on salaries and payments, required once a business crosses the tax-audit turnover threshold.",
      hi: "वेतन और भुगतान पर स्रोत पर काटे गए टैक्स का त्रैमासिक रिटर्न।",
    },
    frequency: "quarterly",
    penalty: "Late filing fee of Rs. 200/day, capped at the TDS amount.",
    legalBasis: "Income-tax Act 1961, Section 200(3); Income-tax Rules, Rule 31A",
    sourceUrl: "https://www.incometax.gov.in/",
    appliesTo: (p) => p.annualTurnoverInr > 1_00_00_000 && p.employeeCount >= 1,
    nextDueDate: (today) => nextQuarterlyDate(today, 31),
  },
];
