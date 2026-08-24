import { COMPLIANCE_RULES } from "@/lib/seed-data/compliance-rules";
import type { BusinessProfile, ChecklistItem, ChecklistStatus } from "@/lib/types";

const MS_PER_DAY = 1000 * 60 * 60 * 24;

function statusFor(daysUntilDue: number): ChecklistStatus {
  if (daysUntilDue < 0) return "overdue";
  if (daysUntilDue <= 14) return "due-soon";
  return "upcoming";
}

export function generateChecklist(
  profile: BusinessProfile,
  today: Date = new Date(),
): ChecklistItem[] {
  const items: ChecklistItem[] = COMPLIANCE_RULES.filter((rule) => rule.appliesTo(profile)).map(
    (rule) => {
      const dueDate = rule.nextDueDate(today);
      const daysUntilDue = Math.round((dueDate.getTime() - today.getTime()) / MS_PER_DAY);
      return {
        ruleId: rule.id,
        title: rule.title,
        category: rule.category,
        description: rule.description,
        dueDate: dueDate.toISOString().slice(0, 10),
        daysUntilDue,
        status: statusFor(daysUntilDue),
        penalty: rule.penalty,
        frequency: rule.frequency,
        legalBasis: rule.legalBasis,
        sourceUrl: rule.sourceUrl,
      };
    },
  );

  return items.sort((a, b) => a.daysUntilDue - b.daysUntilDue);
}
