import { z } from "zod";

export const businessProfileSchema = z.object({
  businessName: z.string().min(1, "Business name is required").max(200),
  ownerName: z.string().min(1, "Owner name is required").max(200),
  sector: z.enum(["Manufacturing", "Services", "Trading", "Agriculture", "All"]),
  enterpriseCategory: z.enum(["Micro", "Small", "Medium"]),
  state: z.string().min(1, "State is required"),
  annualTurnoverInr: z.number().min(0).max(1_000_000_00_00_000),
  employeeCount: z.number().int().min(0).max(100_000),
  yearsOperating: z.number().min(0).max(150),
  isUdyamRegistered: z.boolean(),
  isGstRegistered: z.boolean(),
  gstScheme: z.enum(["regular", "composition", "none"]),
  ownerCategory: z.enum(["general", "sc_st", "obc", "women", "minority", "pwd"]),
  language: z.enum(["en", "hi"]),
});

export type BusinessProfileInput = z.infer<typeof businessProfileSchema>;
