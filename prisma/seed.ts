import { PrismaClient } from "@prisma/client";

import { hashPassword } from "../src/lib/auth/password";
import { mockCompanySetting, mockLeads, mockUsers } from "../src/lib/db/mock-data";
import { getSeedAdminEmail, getSeedAdminPassword, shouldSeedDefaultUsers } from "../src/shared/config/env";

process.loadEnvFile?.();

const prisma = new PrismaClient();

async function main() {
  const adminEmail = getSeedAdminEmail();
  const adminPasswordHash = await hashPassword(getSeedAdminPassword());
  const seedUsers = shouldSeedDefaultUsers();

  await prisma.$transaction([
    prisma.leadNote.deleteMany(),
    prisma.followUp.deleteMany(),
    prisma.leadSummary.deleteMany(),
    prisma.message.deleteMany(),
    prisma.lead.deleteMany(),
    prisma.companySetting.deleteMany(),
    prisma.user.deleteMany(),
  ]);

  if (seedUsers) {
    await prisma.user.createMany({
      data: mockUsers.map((user, index) => ({
        id: user.id,
        name: user.name,
        email: index === 0 ? adminEmail.toLowerCase() : user.email.toLowerCase(),
        passwordHash: adminPasswordHash,
        role: user.role,
        createdAt: new Date(user.createdAt),
      })),
    });
  }

  await prisma.companySetting.create({
    data: {
      id: mockCompanySetting.id,
      companyName: mockCompanySetting.companyName,
      coverageArea: mockCompanySetting.coverageArea,
      workingHours: mockCompanySetting.workingHours,
      welcomeMessage: mockCompanySetting.welcomeMessage,
      followUpDelayHours: mockCompanySetting.followUpDelayHours,
      classificationRules: mockCompanySetting.classificationRules,
      createdAt: new Date(mockCompanySetting.createdAt),
      updatedAt: new Date(mockCompanySetting.updatedAt),
    },
  });

  for (const lead of mockLeads) {
    await prisma.lead.create({
      data: {
        id: lead.id,
        name: lead.name,
        phone: lead.phone,
        email: lead.email,
        city: lead.city,
        state: lead.state,
        propertyType: lead.propertyType,
        averageBill: lead.averageBill,
        ownershipType: lead.ownershipType,
        areaAvailable: lead.areaAvailable ?? null,
        interestLevel: lead.interestLevel,
        urgency: lead.urgency,
        classification: lead.classification,
        status: lead.status,
        assignedUserId: lead.assignedUserId ?? null,
        source: lead.source,
        createdAt: new Date(lead.createdAt),
        updatedAt: new Date(lead.updatedAt),
      },
    });

    if (lead.messages.length) {
      await prisma.message.createMany({
        data: lead.messages.map((message) => ({
          id: message.id,
          leadId: message.leadId,
          channel: message.channel,
          senderType: message.senderType,
          body: message.body,
          timestamp: new Date(message.timestamp),
        })),
      });
    }

    if (lead.summary) {
      await prisma.leadSummary.create({
        data: {
          id: lead.summary.id,
          leadId: lead.summary.leadId,
          aiSummary: lead.summary.aiSummary,
          recommendation: lead.summary.recommendation,
          generatedAt: new Date(lead.summary.generatedAt),
        },
      });
    }

    if (lead.followUps.length) {
      await prisma.followUp.createMany({
        data: lead.followUps.map((followUp) => ({
          id: followUp.id,
          leadId: followUp.leadId,
          scheduledFor: new Date(followUp.scheduledFor),
          status: followUp.status,
          templateKey: followUp.templateKey,
          sentAt: followUp.sentAt ? new Date(followUp.sentAt) : null,
        })),
      });
    }

    if (lead.notes.length) {
      await prisma.leadNote.createMany({
        data: lead.notes.map((note) => ({
          id: note.id,
          leadId: note.leadId,
          userId: note.userId,
          noteText: note.noteText,
          createdAt: new Date(note.createdAt),
        })),
      });
    }
  }

  console.log("Seed completed successfully.");
  console.log({
    adminEmail: seedUsers ? adminEmail : null,
    seededUsers: seedUsers ? mockUsers.length : 0,
    leads: mockLeads.length,
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
