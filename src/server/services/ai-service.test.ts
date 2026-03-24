import { describe, expect, it, vi } from "vitest";

import { buildFallbackLeadSummary } from "../../lib/ai/fallback";
import type { Lead } from "@/shared/types/domain";

import { generateLeadSummary } from "./ai-service";

const leadFixture: Lead = {
  id: "lead-1",
  name: "Mariana Costa",
  phone: "+55 11 99999-0000",
  email: "mariana@example.com",
  city: "Campinas",
  state: "SP",
  propertyType: "COMMERCIAL",
  averageBill: 1800,
  ownershipType: "OWNER",
  areaAvailable: 240,
  interestLevel: "HIGH",
  urgency: "IMMEDIATE",
  classification: "HOT",
  status: "QUALIFYING",
  assignedUserId: "user-admin",
  source: "Meta Ads",
  createdAt: "2026-03-16T10:00:00.000Z",
  updatedAt: "2026-03-16T10:00:00.000Z",
  messages: [
    {
      id: "message-1",
      leadId: "lead-1",
      channel: "WHATSAPP",
      senderType: "LEAD",
      body: "Quero entender a economia e prazo de retorno.",
      timestamp: "2026-03-16T10:00:00.000Z",
    },
  ],
  summary: null,
  followUps: [],
  notes: [],
};

describe("generateLeadSummary", () => {
  it("usa o provider quando a resposta e valida", async () => {
    const summary = await generateLeadSummary(leadFixture, {
      provider: {
        generateLeadSummary: vi.fn().mockResolvedValue({
          aiSummary: "Lead com alto potencial comercial e forte sinal de compra.",
          recommendation: "Acionar consultor senior ainda hoje e preparar proposta.",
        }),
      },
    });

    expect(summary).toEqual({
      aiSummary: "Lead com alto potencial comercial e forte sinal de compra.",
      recommendation: "Acionar consultor senior ainda hoje e preparar proposta.",
    });
  });

  it("faz fallback seguro quando o provider falha", async () => {
    const logger = {
      error: vi.fn(),
      warn: vi.fn(),
    };

    const summary = await generateLeadSummary(leadFixture, {
      provider: {
        generateLeadSummary: vi.fn().mockRejectedValue(new Error("provider down")),
      },
      logger,
    });

    expect(summary).toEqual(buildFallbackLeadSummary(leadFixture));
    expect(logger.error).toHaveBeenCalledTimes(1);
  });
});
