import { NextResponse } from "next/server";

import { logServerEvent } from "@/shared/logger";
import { createLeadSchema } from "@/lib/validations/lead";
import { listLeads } from "@/server/repositories/lead-repository";
import { ingestLead } from "@/server/services/lead-intake-service";

export async function GET() {
  const leads = await listLeads();
  return NextResponse.json(leads);
}

export async function POST(request: Request) {
  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    logServerEvent("warn", "lead_create_invalid_json", {
      route: "/api/leads",
    });
    return NextResponse.json({ error: "JSON invalido na criacao do lead." }, { status: 400 });
  }

  const parsed = createLeadSchema.safeParse(payload);

  if (!parsed.success) {
    logServerEvent("warn", "lead_create_invalid_payload", {
      route: "/api/leads",
    });
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  try {
    const lead = await ingestLead({
      ...parsed.data,
      source: parsed.data.source,
      channel: "WEB_FORM",
    });

    return NextResponse.json(lead, { status: 201 });
  } catch (error) {
    logServerEvent("error", "lead_create_failed", {
      route: "/api/leads",
      message: error instanceof Error ? error.message : "unknown_error",
    });

    return NextResponse.json({ error: "Nao foi possivel criar o lead." }, { status: 500 });
  }
}
