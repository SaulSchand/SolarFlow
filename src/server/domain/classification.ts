import type { LeadClassification } from "@/shared/types/domain";

type Input = {
  averageBill: number;
  state: string;
  interestLevel: "HIGH" | "MEDIUM" | "LOW";
  urgency: "IMMEDIATE" | "THIS_MONTH" | "EXPLORING";
  invalidStates: string[];
  hotBillThreshold: number;
  warmBillThreshold: number;
};

export function classifyLead(input: Input): LeadClassification {
  if (input.invalidStates.includes(input.state.toUpperCase())) {
    return "INVALID";
  }

  if (
    input.averageBill >= input.hotBillThreshold ||
    (input.interestLevel === "HIGH" && input.urgency === "IMMEDIATE")
  ) {
    return "HOT";
  }

  if (
    input.averageBill >= input.warmBillThreshold ||
    input.interestLevel === "MEDIUM" ||
    input.urgency === "THIS_MONTH"
  ) {
    return "WARM";
  }

  return "COLD";
}
