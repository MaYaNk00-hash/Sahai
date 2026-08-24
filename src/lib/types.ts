export type EnterpriseCategory = "Micro" | "Small" | "Medium";

export type Sector =
  | "Manufacturing"
  | "Services"
  | "Trading"
  | "Agriculture"
  | "All";

export type OwnerCategory =
  | "general"
  | "sc_st"
  | "obc"
  | "women"
  | "minority"
  | "pwd";

export type Language = "en" | "hi";

export interface BusinessProfile {
  id?: string;
  businessName: string;
  ownerName: string;
  sector: Sector;
  enterpriseCategory: EnterpriseCategory;
  state: string;
  annualTurnoverInr: number;
  employeeCount: number;
  yearsOperating: number;
  isUdyamRegistered: boolean;
  isGstRegistered: boolean;
  gstScheme: "regular" | "composition" | "none";
  ownerCategory: OwnerCategory;
  language: Language;
  createdAt?: string;
}

export interface SchemeEligibilityCriteria {
  sectors?: Sector[];
  enterpriseCategories?: EnterpriseCategory[];
  states?: string[];
  maxTurnoverInr?: number;
  minTurnoverInr?: number;
  maxEmployeeCount?: number;
  requiresUdyam?: boolean;
  requiresGst?: boolean;
  maxYearsOperating?: number;
  ownerCategories?: OwnerCategory[];
}

export interface Scheme {
  id: string;
  name: string;
  authority: string;
  description: string;
  benefits: string;
  eligibility: SchemeEligibilityCriteria;
  requiredDocuments: string[];
  applyUrl?: string;
  sourceUrl: string;
  lastVerified: string;
}

export interface SchemeMatch {
  scheme: Scheme;
  eligible: boolean;
  confidence: number;
  matchedCriteria: string[];
  unmatchedCriteria: string[];
  explanation: { en: string; hi: string };
  simpleExplanation: { en: string; hi: string };
  needsCaReview: boolean;
  staleData: boolean;
}

export type ComplianceCategory =
  | "GST"
  | "Labor"
  | "MSME"
  | "Income Tax"
  | "Shops & Establishment";

export type ChecklistStatus = "upcoming" | "due-soon" | "overdue";

export interface ChecklistItem {
  ruleId: string;
  title: { en: string; hi: string };
  category: ComplianceCategory;
  description: { en: string; hi: string };
  dueDate: string;
  daysUntilDue: number;
  status: ChecklistStatus;
  penalty: string;
  frequency: "monthly" | "quarterly" | "annual" | "one-time";
  legalBasis: string;
  sourceUrl: string;
}

export interface MonthlyFinancialRecord {
  month: string;
  revenue: number;
  expenses: number;
}
