import { describe, expect, it } from "vitest";

import type { Lead } from "@/shared/types/domain";

import { AUTOMATION_TEMPLATE_KEYS, getLeadOperationalInsight } from "./operations";

const baseLead: Lead = {
  id: "lead-1",
  name: "Teste",
  phone: "11999999999",
  city: "Campinas",
  state: "SP",
  propertyType: "COMMERCIAL",
  averageBill: 1200,
  ownershipType: "OWNER",
  interestLevel: "HIGH",
  urgency: "IMMEDIATE",
  classification: "HOT",
  status: "NEW",
  assignedUserId: null,
  source: "Meta Ads",
  createdAt: "2026-03-14T10:00:00.000Z",
  updatedAt: "2026-03-14T10:00:00.000Z",
  messages: [],
  summary: null,
  followUps: [],
  notes: [],
};

describe("getLeadOperationalInsight", () => {
  it("cria follow-up automatico para lead novo sem resposta apos 24 horas", () => {
    const insight = getLeadOperationalInsight(baseLead, new Date("2026-03-15T12:00:00.000Z"));

    expect(insight.automationCandidates).toEqual([
      expect.objectContaining({
        templateKey: AUTOMATION_TEMPLATE_KEYS.newNoResponse24h,
      }),
    ]);
  });

  it("sinaliza alerta para lead quente sem responsavel", () => {
    const insight = getLeadOperationalInsight(baseLead, new Date("2026-03-14T12:00:00.000Z"));

    expect(insight.needsHotUnassignedAlert).toBe(true);
    expect(insight.nextAction).toContain("Atribuir responsavel");
  });

  it("cria follow-up automatico para lead morno parado ha 3 dias", () => {
    const insight = getLeadOperationalInsight(
      {
        ...baseLead,
        classification: "WARM",
        status: "CONTACTED",
        assignedUserId: "user-sales",
      },
      new Date("2026-03-17T12:00:00.000Z"),
    );

    expect(insight.automationCandidates).toEqual([
      expect.objectContaining({
        templateKey: AUTOMATION_TEMPLATE_KEYS.warmStalled3d,
      }),
    ]);
  });
});
