import type { Lead } from "@/shared/types/domain";

import type { LeadSummaryResult } from "./types";

function formatCurrency(value: number) {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  });
}

export function buildFallbackLeadSummary(lead: Lead): LeadSummaryResult {
  const aiSummary = [
    `${lead.propertyType === "COMMERCIAL" ? "Lead comercial" : "Lead residencial"} em ${lead.city}/${lead.state}`,
    `conta media de ${formatCurrency(lead.averageBill)}`,
    `classificacao ${lead.classification.toLowerCase()}`,
    `origem ${lead.source}`,
  ].join(", ");

  const recommendation =
    lead.classification === "HOT"
      ? "Priorizar contato humano imediato, validar area disponivel e iniciar proposta consultiva."
      : lead.classification === "WARM"
        ? "Manter nutricao comercial com follow-up programado e coletar dados adicionais de consumo."
        : lead.classification === "COLD"
          ? "Usar fluxo educativo curto e reavaliar interesse em ate 7 dias."
          : "Encerrar cadencia automatica e revisar aderencia geografica ou documental.";

  return {
    aiSummary,
    recommendation,
  };
}
