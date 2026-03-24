import { prisma } from "@/lib/db/prisma";
import { getLeadOperationalInsight } from "@/server/domain/operations";
import type { DashboardMetrics } from "@/shared/types/domain";

import { serializeDashboardMetrics } from "./serializers";
import { leadInclude, serializeLead } from "./serializers";
import { syncOperationalFollowUps } from "./lead-repository";

export async function getDashboardMetrics(): Promise<DashboardMetrics> {
  await syncOperationalFollowUps();
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const [leads, pendingFollowUps, sentFollowUps, summariesGenerated, leadsToday, summariesToday, followUpsCreatedToday, followUpsSentToday, latestLead] = await Promise.all([
    prisma.lead.findMany({
      include: leadInclude,
    }),
    prisma.followUp.count({
      where: {
        status: "PENDING",
      },
    }),
    prisma.followUp.count({
      where: {
        status: "SENT",
      },
    }),
    prisma.leadSummary.count(),
    prisma.lead.count({
      where: {
        createdAt: {
          gte: startOfDay,
        },
      },
    }),
    prisma.leadSummary.count({
      where: {
        generatedAt: {
          gte: startOfDay,
        },
      },
    }),
    prisma.followUp.count({
      where: {
        scheduledFor: {
          gte: startOfDay,
        },
      },
    }),
    prisma.followUp.count({
      where: {
        sentAt: {
          gte: startOfDay,
        },
      },
    }),
    prisma.lead.findFirst({
      orderBy: {
        createdAt: "desc",
      },
      select: {
        createdAt: true,
      },
    }),
  ]);

  const serializedLeads = leads.map(serializeLead);
  const hotLeads = serializedLeads.filter((lead) => lead.classification === "HOT").length;
  const hotLeadsWithoutOwner = serializedLeads.filter((lead) => lead.classification === "HOT" && !lead.assignedUserId).length;
  const conversionWindowLeads = serializedLeads.filter((lead) => ["HOT", "WARM"].includes(lead.classification)).length;
  const leadsAwaitingAction = serializedLeads.filter((lead) => getLeadOperationalInsight(lead).waitingAction).length;

  return serializeDashboardMetrics({
    totalLeads: serializedLeads.length,
    hotLeads,
    pendingFollowUps,
    conversionWindowLeads,
    hotLeadsWithoutOwner,
    leadsAwaitingAction,
    summariesGenerated,
    sentFollowUps,
    leadsToday,
    summariesToday,
    followUpsCreatedToday,
    followUpsSentToday,
    lastLeadReceivedAt: latestLead?.createdAt.toISOString() ?? null,
  });
}
