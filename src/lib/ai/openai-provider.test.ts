import { describe, expect, it } from "vitest";

import { parseLeadSummaryPayload } from "./openai-provider";

describe("parseLeadSummaryPayload", () => {
  it("aceita JSON puro", () => {
    const result = parseLeadSummaryPayload(
      JSON.stringify({
        aiSummary: "Resumo comercial objetivo.",
        recommendation: "Entrar em contato hoje.",
      }),
    );

    expect(result.aiSummary).toBe("Resumo comercial objetivo.");
    expect(result.recommendation).toBe("Entrar em contato hoje.");
  });

  it("aceita JSON envolto em code fence", () => {
    const result = parseLeadSummaryPayload(
      "```json\n{\"aiSummary\":\"Resumo via provider.\",\"recommendation\":\"Agendar call tecnica.\"}\n```",
    );

    expect(result).toEqual({
      aiSummary: "Resumo via provider.",
      recommendation: "Agendar call tecnica.",
    });
  });
});
