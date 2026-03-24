import type { Prisma, CompanySetting as PrismaCompanySetting, FollowUp as PrismaFollowUp, Lead as PrismaLead, LeadNote as PrismaLeadNote, LeadSummary as PrismaLeadSummary, Message as PrismaMessage, User as PrismaUser } from "@prisma/client";

import type {
  CompanySetting,
  DashboardMetrics,
  FollowUp,
  Lead,
  LeadNote,
  LeadSummary,
  Message,
  User,
} from "@/shared/types/domain";

type LeadWithRelations = PrismaLead & {
  messages: PrismaMessage[];
  summary: PrismaLeadSummary | null;
  followUps: PrismaFollowUp[];
  notes: PrismaLeadNote[];
};

type FollowUpWithLead = PrismaFollowUp & {
  lead: LeadWithRelations;
};

function toIso(value: Date | null) {
  return value ? value.toISOString() : null;
}

function serializeMessage(message: PrismaMessage): Message {
  return {
    id: message.id,
    leadId: message.leadId,
    channel: message.channel,
    senderType: message.senderType,
    body: message.body,
    timestamp: message.timestamp.toISOString(),
  };
}

function serializeSummary(summary: PrismaLeadSummary | null): LeadSummary | null {
  if (!summary) {
    return null;
  }

  return {
    id: summary.id,
    leadId: summary.leadId,
    aiSummary: summary.aiSummary,
    recommendation: summary.recommendation,
    generatedAt: summary.generatedAt.toISOString(),
  };
}

function serializeNote(note: PrismaLeadNote): LeadNote {
  return {
    id: note.id,
    leadId: note.leadId,
    userId: note.userId,
    noteText: note.noteText,
    createdAt: note.createdAt.toISOString(),
  };
}

export function serializeFollowUp(followUp: PrismaFollowUp): FollowUp {
  return {
    id: followUp.id,
    leadId: followUp.leadId,
    scheduledFor: followUp.scheduledFor.toISOString(),
    status: followUp.status,
    templateKey: followUp.templateKey,
    sentAt: toIso(followUp.sentAt),
  };
}

export function serializeLead(lead: LeadWithRelations): Lead {
  return {
    id: lead.id,
    name: lead.name,
    phone: lead.phone,
    email: lead.email ?? undefined,
    city: lead.city,
    state: lead.state,
    propertyType: lead.propertyType,
    averageBill: lead.averageBill,
    ownershipType: lead.ownershipType,
    areaAvailable: lead.areaAvailable,
    interestLevel: lead.interestLevel,
    urgency: lead.urgency,
    classification: lead.classification,
    status: lead.status,
    assignedUserId: lead.assignedUserId,
    source: lead.source,
    createdAt: lead.createdAt.toISOString(),
    updatedAt: lead.updatedAt.toISOString(),
    messages: lead.messages.map(serializeMessage),
    summary: serializeSummary(lead.summary),
    followUps: lead.followUps.map(serializeFollowUp),
    notes: lead.notes.map(serializeNote),
  };
}

export function serializeUser(user: PrismaUser): User {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    passwordHash: user.passwordHash,
    role: user.role,
    createdAt: user.createdAt.toISOString(),
  };
}

function parseClassificationRules(value: Prisma.JsonValue) {
  const fallback = {
    hotBillThreshold: 800,
    warmBillThreshold: 400,
    invalidStates: [] as string[],
  };

  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return fallback;
  }

  const candidate = value as Record<string, unknown>;

  return {
    hotBillThreshold:
      typeof candidate.hotBillThreshold === "number" ? candidate.hotBillThreshold : fallback.hotBillThreshold,
    warmBillThreshold:
      typeof candidate.warmBillThreshold === "number" ? candidate.warmBillThreshold : fallback.warmBillThreshold,
    invalidStates: Array.isArray(candidate.invalidStates)
      ? candidate.invalidStates.filter((item): item is string => typeof item === "string")
      : fallback.invalidStates,
  };
}

export function serializeCompanySetting(setting: PrismaCompanySetting): CompanySetting {
  return {
    id: setting.id,
    companyName: setting.companyName,
    coverageArea: setting.coverageArea,
    workingHours: setting.workingHours,
    welcomeMessage: setting.welcomeMessage,
    followUpDelayHours: setting.followUpDelayHours,
    classificationRules: parseClassificationRules(setting.classificationRules),
    createdAt: setting.createdAt.toISOString(),
    updatedAt: setting.updatedAt.toISOString(),
  };
}

export function serializeFollowUpWithLead(item: FollowUpWithLead) {
  return {
    ...serializeFollowUp(item),
    lead: serializeLead(item.lead),
  };
}

export function serializeDashboardMetrics(input: {
  totalLeads: number;
  hotLeads: number;
  pendingFollowUps: number;
  conversionWindowLeads: number;
  hotLeadsWithoutOwner: number;
  leadsAwaitingAction: number;
  summariesGenerated: number;
  sentFollowUps: number;
  leadsToday: number;
  summariesToday: number;
  followUpsCreatedToday: number;
  followUpsSentToday: number;
  lastLeadReceivedAt: string | null;
}): DashboardMetrics {
  return input;
}

export const leadInclude = {
  messages: {
    orderBy: {
      timestamp: "desc",
    },
  },
  summary: true,
  followUps: {
    orderBy: {
      scheduledFor: "asc",
    },
  },
  notes: {
    orderBy: {
      createdAt: "desc",
    },
  },
} satisfies Prisma.LeadInclude;
