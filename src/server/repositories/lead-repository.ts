import { prisma } from "@/lib/db/prisma";
import { getLeadOperationalInsight } from "@/server/domain/operations";
import type { CompanySetting, FollowUp, Lead, LeadStatus, Message } from "@/shared/types/domain";

import { leadInclude, serializeCompanySetting, serializeFollowUp, serializeFollowUpWithLead, serializeLead } from "./serializers";

async function getCompanySettingRecord() {
  const setting = await prisma.companySetting.findFirst({
    orderBy: {
      createdAt: "asc",
    },
  });

  if (!setting) {
    throw new Error("Company settings not configured.");
  }

  return setting;
}

export async function listLeads() {
  await syncOperationalFollowUps();

  const leads = await prisma.lead.findMany({
    include: leadInclude,
    orderBy: {
      updatedAt: "desc",
    },
  });

  return leads.map(serializeLead);
}

export async function getLeadById(id: string) {
  await syncOperationalFollowUps();

  const lead = await prisma.lead.findUnique({
    where: {
      id,
    },
    include: leadInclude,
  });

  return lead ? serializeLead(lead) : null;
}

export async function syncOperationalFollowUps() {
  const leads = await prisma.lead.findMany({
    include: leadInclude,
  });

  const candidates = leads.flatMap((lead) => {
    const serialized = serializeLead(lead);
    const insight = getLeadOperationalInsight(serialized);

    return insight.automationCandidates.map((candidate) => ({
      leadId: serialized.id,
      templateKey: candidate.templateKey,
      scheduledFor: candidate.scheduledFor,
    }));
  });

  if (!candidates.length) {
    return [];
  }

  const existingPending = await prisma.followUp.findMany({
    where: {
      status: "PENDING",
      OR: candidates.map((candidate) => ({
        leadId: candidate.leadId,
        templateKey: candidate.templateKey,
      })),
    },
    select: {
      leadId: true,
      templateKey: true,
    },
  });

  const existingKeys = new Set(existingPending.map((item) => `${item.leadId}:${item.templateKey}`));
  const created: FollowUp[] = [];

  for (const candidate of candidates) {
    const key = `${candidate.leadId}:${candidate.templateKey}`;

    if (existingKeys.has(key)) {
      continue;
    }

    const followUp = await prisma.followUp.create({
      data: {
        leadId: candidate.leadId,
        scheduledFor: candidate.scheduledFor,
        status: "PENDING",
        templateKey: candidate.templateKey,
      },
    });

    created.push(serializeFollowUp(followUp));
    existingKeys.add(key);
  }

  return created;
}

export async function listFollowUps() {
  await syncOperationalFollowUps();

  const followUps = await prisma.followUp.findMany({
    include: {
      lead: {
        include: leadInclude,
      },
    },
    orderBy: {
      scheduledFor: "asc",
    },
  });

  return followUps.map(serializeFollowUpWithLead);
}

export async function updateLeadStatus(id: string, status: LeadStatus) {
  try {
    const lead = await prisma.lead.update({
      where: {
        id,
      },
      data: {
        status,
      },
      include: leadInclude,
    });

    await syncOperationalFollowUps();
    return serializeLead(lead);
  } catch {
    return null;
  }
}

export async function assignLead(id: string, assignedUserId: string | null) {
  try {
    const lead = await prisma.lead.update({
      where: {
        id,
      },
      data: {
        assignedUserId,
      },
      include: leadInclude,
    });

    await syncOperationalFollowUps();
    return serializeLead(lead);
  } catch {
    return null;
  }
}

export async function saveLead(input: Omit<Lead, "id" | "createdAt" | "updatedAt" | "messages" | "summary" | "followUps" | "notes">) {
  const lead = await prisma.lead.create({
    data: {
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
      classification: input.classification,
      status: input.status,
      assignedUserId: input.assignedUserId,
      source: input.source,
    },
    include: leadInclude,
  });

  await syncOperationalFollowUps();
  return serializeLead(lead);
}

export async function createFollowUp(leadId: string, followUp: FollowUp) {
  try {
    const created = await prisma.followUp.create({
      data: {
        leadId,
        scheduledFor: new Date(followUp.scheduledFor),
        status: followUp.status,
        templateKey: followUp.templateKey,
        sentAt: followUp.sentAt ? new Date(followUp.sentAt) : null,
      },
    });

    return serializeFollowUp(created);
  } catch {
    return null;
  }
}

export async function createLeadMessage(input: Omit<Message, "id" | "timestamp">) {
  try {
    const message = await prisma.message.create({
      data: {
        leadId: input.leadId,
        channel: input.channel,
        senderType: input.senderType,
        body: input.body,
      },
    });

    return {
      id: message.id,
      leadId: message.leadId,
      channel: message.channel,
      senderType: message.senderType,
      body: message.body,
      timestamp: message.timestamp.toISOString(),
    };
  } catch {
    return null;
  }
}

export async function sendFollowUp(id: string) {
  try {
    const followUp = await prisma.followUp.update({
      where: {
        id,
      },
      data: {
        status: "SENT",
        sentAt: new Date(),
      },
      include: {
        lead: {
          include: leadInclude,
        },
      },
    });

    return serializeFollowUpWithLead(followUp);
  } catch {
    return null;
  }
}

export async function runPendingFollowUps() {
  await syncOperationalFollowUps();

  const pending = await prisma.followUp.findMany({
    where: {
      status: "PENDING",
      scheduledFor: {
        lte: new Date(),
      },
    },
    orderBy: {
      scheduledFor: "asc",
    },
  });

  if (!pending.length) {
    return [];
  }

  const sentAt = new Date();

  await prisma.followUp.updateMany({
    where: {
      id: {
        in: pending.map((item) => item.id),
      },
    },
    data: {
      status: "SENT",
      sentAt,
    },
  });

  return pending.map((item) =>
    serializeFollowUp({
      ...item,
      status: "SENT",
      sentAt,
    }),
  );
}

export async function getCompanySetting(): Promise<CompanySetting> {
  return serializeCompanySetting(await getCompanySettingRecord());
}

export async function updateCompanySetting(input: Partial<CompanySetting>) {
  const current = await getCompanySettingRecord();

  const updated = await prisma.companySetting.update({
    where: {
      id: current.id,
    },
    data: {
      companyName: input.companyName,
      coverageArea: input.coverageArea,
      workingHours: input.workingHours,
      welcomeMessage: input.welcomeMessage,
      followUpDelayHours: input.followUpDelayHours,
      classificationRules: input.classificationRules,
    },
  });

  return serializeCompanySetting(updated);
}

export async function createLeadNote(leadId: string, userId: string, noteText: string) {
  try {
    const note = await prisma.leadNote.create({
      data: {
        leadId,
        userId,
        noteText,
      },
    });

    return {
      id: note.id,
      leadId: note.leadId,
      userId: note.userId,
      noteText: note.noteText,
      createdAt: note.createdAt.toISOString(),
    };
  } catch {
    return null;
  }
}

export async function upsertLeadSummary(
  leadId: string,
  input: {
    aiSummary: string;
    recommendation: string;
  },
) {
  const summary = await prisma.leadSummary.upsert({
    where: {
      leadId,
    },
    update: {
      aiSummary: input.aiSummary,
      recommendation: input.recommendation,
      generatedAt: new Date(),
    },
    create: {
      leadId,
      aiSummary: input.aiSummary,
      recommendation: input.recommendation,
    },
  });

  return {
    id: summary.id,
    leadId: summary.leadId,
    aiSummary: summary.aiSummary,
    recommendation: summary.recommendation,
    generatedAt: summary.generatedAt.toISOString(),
  };
}
