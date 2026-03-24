import { describe, expect, it } from "vitest";

import { classifyLead } from "./classification";

describe("classifyLead", () => {
  it("marca lead como HOT quando a conta supera o limite quente", () => {
    const result = classifyLead({
      averageBill: 1000,
      state: "SP",
      interestLevel: "MEDIUM",
      urgency: "THIS_MONTH",
      invalidStates: ["AM"],
      hotBillThreshold: 800,
      warmBillThreshold: 400,
    });

    expect(result).toBe("HOT");
  });

  it("marca lead como INVALID para estados fora da cobertura", () => {
    const result = classifyLead({
      averageBill: 900,
      state: "AM",
      interestLevel: "HIGH",
      urgency: "IMMEDIATE",
      invalidStates: ["AM"],
      hotBillThreshold: 800,
      warmBillThreshold: 400,
    });

    expect(result).toBe("INVALID");
  });
});
