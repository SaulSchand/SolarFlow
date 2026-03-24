import { Prisma, PrismaClient } from "@prisma/client";

import { E2E_LEAD_PREFIX } from "../fixtures/lead-payloads";

process.loadEnvFile?.();

const prisma = new PrismaClient();

export type CompanySettingSnapshot = {
  companyName: string;
  coverageArea: string;
  workingHours: string;
  welcomeMessage: string;
  followUpDelayHours: number;
  classificationRules: Prisma.InputJsonValue;
};

export async function cleanupTestLeads() {
  await prisma.lead.deleteMany({
    where: {
      name: {
        startsWith: E2E_LEAD_PREFIX,
      },
    },
  });
}

export async function ageLeadForNewNoResponseAutomation(leadId: string, hoursAgo = 25) {
  const timestamp = new Date(Date.now() - hoursAgo * 60 * 60 * 1000);

  await prisma.lead.update({
    where: { id: leadId },
    data: {
      status: "NEW",
      createdAt: timestamp,
      updatedAt: timestamp,
    },
  });
}

export async function createPendingFollowUpForLead(leadId: string, templateKey = "zz_e2e_manual_followup") {
  return prisma.followUp.create({
    data: {
      leadId,
      scheduledFor: new Date(Date.now() - 5 * 60 * 1000),
      status: "PENDING",
      templateKey,
    },
  });
}

export async function getCompanySettingSnapshot(): Promise<CompanySettingSnapshot> {
  const settings = await prisma.companySetting.findFirst({
    orderBy: {
      createdAt: "asc",
    },
  });

  if (!settings) {
    throw new Error("Company settings not configured.");
  }

  return {
    companyName: settings.companyName,
    coverageArea: settings.coverageArea,
    workingHours: settings.workingHours,
    welcomeMessage: settings.welcomeMessage,
    followUpDelayHours: settings.followUpDelayHours,
    classificationRules: settings.classificationRules as Prisma.InputJsonValue,
  };
}

export async function restoreCompanySetting(snapshot: CompanySettingSnapshot) {
  const settings = await prisma.companySetting.findFirst({
    orderBy: {
      createdAt: "asc",
    },
  });

  if (!settings) {
    throw new Error("Company settings not configured.");
  }

  await prisma.companySetting.update({
    where: {
      id: settings.id,
    },
    data: snapshot,
  });
}

export async function disposeTestDb() {
  await prisma.$disconnect();
}
