import { buildFallbackLeadSummary } from "../../lib/ai/fallback";
import { createLeadSummaryProviderFromEnv } from "../../lib/ai/openai-provider";
import type { LeadSummaryProvider, LeadSummaryResult } from "../../lib/ai/types";
import type { Lead } from "@/shared/types/domain";

type Logger = Pick<Console, "error" | "warn">;

type Dependencies = {
  provider?: LeadSummaryProvider | null;
  logger?: Logger;
};

function normalizeSummary(result: LeadSummaryResult, fallback: LeadSummaryResult) {
  return {
    aiSummary: result.aiSummary.trim() || fallback.aiSummary,
    recommendation: result.recommendation.trim() || fallback.recommendation,
  };
}

export async function generateLeadSummary(lead: Lead, dependencies: Dependencies = {}) {
  const fallback = buildFallbackLeadSummary(lead);
  const provider = dependencies.provider ?? createLeadSummaryProviderFromEnv();

  if (!provider) {
    return fallback;
  }

  try {
    const summary = await provider.generateLeadSummary({ lead });
    return normalizeSummary(summary, fallback);
  } catch (error) {
    dependencies.logger?.error(`Lead summary provider failed for ${lead.id}. Falling back to deterministic summary.`, error);
    return fallback;
  }
}
