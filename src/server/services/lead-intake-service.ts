import { logServerEvent } from "@/shared/logger";
import { classifyLead } from "@/server/domain/classification";
import { generateLeadSummary } from "@/server/services/ai-service";
import type { Message, MessageChannel } from "@/shared/types/domain";

import {
  createLeadMessage,
  getCompanySetting,
  getLeadById,
  saveLead,
  upsertLeadSummary,
} from "../repositories/lead-repository";

type LeadIntakeInput = {
  name: string;
  phone: string;
  email?: string;
  city: string;
  state: string;
  propertyType: "RESIDENTIAL" | "COMMERCIAL" | "RURAL";
  averageBill: number;
  ownershipType: "OWNER" | "TENANT" | "BUSINESS_OWNER";
  areaAvailable?: number;
  interestLevel: "HIGH" | "MEDIUM" | "LOW";
  urgency: "IMMEDIATE" | "THIS_MONTH" | "EXPLORING";
  source: string;
  channel?: MessageChannel;
  initialMessage?: string;
};

export async function ingestLead(input: LeadIntakeInput) {
  const settings = await getCompanySetting();
  const classification = classifyLead({
    averageBill: input.averageBill,
    state: input.state,
    interestLevel: input.interestLevel,
    urgency: input.urgency,
    ...settings.classificationRules,
  });

  const lead = await saveLead({
    name: input.name,
    phone: input.phone,
    email: input.email,
    city: input.city,
    state: input.state,
    propertyType: input.propertyType,
    averageBill: input.averageBill,
    ownershipType: input.ownershipType,
    areaAvailable: input.areaAvailable,
    interestLevel: input.interestLevel,
    urgency: input.urgency,
    source: input.source,
    classification,
    status: "NEW",
    assignedUserId: null,
  });

  logServerEvent("info", "lead_intake_saved", {
    leadId: lead.id,
    source: input.source,
    classification,
  });

  if (input.initialMessage?.trim()) {
    const messagePayload: Omit<Message, "id" | "timestamp"> = {
      leadId: lead.id,
      channel: input.channel ?? "WEB_FORM",
      senderType: "LEAD",
      body: input.initialMessage.trim(),
    };

    const message = await createLeadMessage(messagePayload);

    if (!message) {
      logServerEvent("warn", "lead_intake_message_failed", {
        leadId: lead.id,
      });
    }
  }

  const hydratedLead = await getLeadById(lead.id);

  if (!hydratedLead) {
    throw new Error("Lead persisted but could not be reloaded.");
  }

  try {
    const summary = await generateLeadSummary(hydratedLead, { logger: console });
    await upsertLeadSummary(lead.id, summary);
  } catch (error) {
    logServerEvent("error", "lead_intake_summary_failed", {
      leadId: lead.id,
      message: error instanceof Error ? error.message : "unknown_error",
    });
  }

  const finalLead = await getLeadById(lead.id);

  if (!finalLead) {
    throw new Error("Lead persisted but final read failed.");
  }

  return finalLead;
}
