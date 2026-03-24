import type { Lead } from "@/shared/types/domain";

export type LeadSummaryResult = {
  aiSummary: string;
  recommendation: string;
};

export type LeadSummaryRequest = {
  lead: Lead;
};

export interface LeadSummaryProvider {
  generateLeadSummary(input: LeadSummaryRequest): Promise<LeadSummaryResult>;
}
