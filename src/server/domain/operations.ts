import type { FollowUp, Lead } from "@/shared/types/domain";

export const AUTOMATION_TEMPLATE_KEYS = {
  newNoResponse24h: "auto_new_no_response_24h",
  warmStalled3d: "auto_warm_stalled_3d",
} as const;

type AutomationCandidate = {
  templateKey: string;
  scheduledFor: Date;
};

type LeadOperationalInsight = {
  automationCandidates: AutomationCandidate[];
  needsHotUnassignedAlert: boolean;
  nextAction: string;
  waitingAction: boolean;
};

function hasCommercialResponse(lead: Lead) {
  return lead.messages.some((message) => message.senderType === "AI" || message.senderType === "USER");
}

function hasPendingFollowUp(followUps: FollowUp[], templateKey: string) {
  return followUps.some((followUp) => followUp.status === "PENDING" && followUp.templateKey === templateKey);
}

function hoursSince(value: string, now: Date) {
  return (now.getTime() - new Date(value).getTime()) / (1000 * 60 * 60);
}

export function getLeadOperationalInsight(lead: Lead, now = new Date()): LeadOperationalInsight {
  const automationCandidates: AutomationCandidate[] = [];
  const newNoResponseThresholdMet = lead.status === "NEW" && hoursSince(lead.createdAt, now) >= 24 && !hasCommercialResponse(lead);
  const warmStalledThresholdMet =
    lead.classification === "WARM" &&
    !["WON", "LOST"].includes(lead.status) &&
    hoursSince(lead.updatedAt, now) >= 72;
  const needsHotUnassignedAlert = lead.classification === "HOT" && !lead.assignedUserId;

  if (newNoResponseThresholdMet && !hasPendingFollowUp(lead.followUps, AUTOMATION_TEMPLATE_KEYS.newNoResponse24h)) {
    automationCandidates.push({
      templateKey: AUTOMATION_TEMPLATE_KEYS.newNoResponse24h,
      scheduledFor: now,
    });
  }

  if (warmStalledThresholdMet && !hasPendingFollowUp(lead.followUps, AUTOMATION_TEMPLATE_KEYS.warmStalled3d)) {
    automationCandidates.push({
      templateKey: AUTOMATION_TEMPLATE_KEYS.warmStalled3d,
      scheduledFor: now,
    });
  }

  const pendingFollowUp = lead.followUps.find((item) => item.status === "PENDING");
  const nextAction = needsHotUnassignedAlert
    ? "Atribuir responsavel humano imediatamente."
    : pendingFollowUp
      ? `Executar follow-up ${pendingFollowUp.templateKey}.`
      : lead.summary?.recommendation ?? "Sem acao automatica pendente no momento.";

  return {
    automationCandidates,
    needsHotUnassignedAlert,
    nextAction,
    waitingAction: needsHotUnassignedAlert || Boolean(pendingFollowUp) || automationCandidates.length > 0,
  };
}
