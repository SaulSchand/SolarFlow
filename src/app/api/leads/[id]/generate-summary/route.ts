import { NextResponse } from "next/server";

import { getLeadById, upsertLeadSummary } from "@/server/repositories/lead-repository";
import { generateLeadSummary } from "@/server/services/ai-service";

type Params = {
  params: Promise<{ id: string }>;
};

export async function POST(_: Request, { params }: Params) {
  const { id } = await params;
  const lead = await getLeadById(id);

  if (!lead) {
    return NextResponse.json({ error: "Lead nao encontrado." }, { status: 404 });
  }

  const summary = await generateLeadSummary(lead, { logger: console });
  const saved = await upsertLeadSummary(id, summary);

  return NextResponse.json({
    aiSummary: saved.aiSummary,
    recommendation: saved.recommendation,
  });
}
