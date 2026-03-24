import { NextResponse } from "next/server";

import { logServerEvent } from "@/shared/logger";
import { getLeadWebhookSecret } from "@/shared/config/env";
import { webhookLeadSchema } from "@/lib/validations/lead";
import { ingestLead } from "@/server/services/lead-intake-service";

function isWebhookAuthorized(request: Request) {
  const secret = getLeadWebhookSecret();

  if (!secret) {
    return true;
  }

  return request.headers.get("x-solarflow-webhook-secret") === secret;
}

export async function POST(request: Request) {
  getLeadWebhookSecret();

  if (!isWebhookAuthorized(request)) {
    logServerEvent("warn", "lead_webhook_unauthorized", {
      route: "/api/webhooks/leads",
    });
    return NextResponse.json({ error: "Webhook nao autorizado." }, { status: 401 });
  }

  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    logServerEvent("warn", "lead_webhook_invalid_json", {
      route: "/api/webhooks/leads",
    });
    return NextResponse.json({ error: "JSON invalido no webhook." }, { status: 400 });
  }

  const parsed = webhookLeadSchema.safeParse(payload);

  if (!parsed.success) {
    logServerEvent("warn", "lead_webhook_invalid_payload", {
      route: "/api/webhooks/leads",
    });
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  try {
    const lead = await ingestLead({
      name: parsed.data.name,
      phone: parsed.data.phone,
      email: parsed.data.email,
      city: parsed.data.city,
      state: parsed.data.state,
      propertyType: parsed.data.propertyType,
      averageBill: parsed.data.averageBill,
      ownershipType: parsed.data.ownershipType,
      areaAvailable: parsed.data.areaAvailable,
      interestLevel: parsed.data.interestLevel,
      urgency: parsed.data.urgency,
      source: parsed.data.channel.toLowerCase(),
      channel: parsed.data.channel,
      initialMessage: parsed.data.initialMessage,
    });

    return NextResponse.json(lead, { status: 202 });
  } catch (error) {
    logServerEvent("error", "lead_webhook_failed", {
      route: "/api/webhooks/leads",
      message: error instanceof Error ? error.message : "unknown_error",
    });

    return NextResponse.json({ error: "Nao foi possivel processar o lead." }, { status: 500 });
  }
}
