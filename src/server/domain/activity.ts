import type { Lead } from "@/shared/types/domain";

function maxIso(values: Array<string | null | undefined>) {
  const filtered = values.filter((value): value is string => Boolean(value));

  if (!filtered.length) {
    return null;
  }

  return filtered.sort((left, right) => new Date(right).getTime() - new Date(left).getTime())[0] ?? null;
}

export function getLeadLastActionAt(lead: Lead) {
  return maxIso([
    lead.updatedAt,
    lead.summary?.generatedAt,
    ...lead.messages.map((message) => message.timestamp),
    ...lead.notes.map((note) => note.createdAt),
    ...lead.followUps.flatMap((followUp) => [followUp.sentAt, followUp.scheduledFor]),
  ]);
}
