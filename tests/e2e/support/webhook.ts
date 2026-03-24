import { expect, type APIRequestContext } from "@playwright/test";

import type { WebhookLeadPayload } from "../fixtures/lead-payloads";

function buildWebhookHeaders() {
  const secret = process.env.LEAD_WEBHOOK_SECRET?.trim();

  return secret ? { "x-solarflow-webhook-secret": secret } : undefined;
}

export async function createLeadViaWebhook(request: APIRequestContext, payload: WebhookLeadPayload) {
  const response = await request.post("/api/webhooks/leads", {
    data: payload,
    headers: buildWebhookHeaders(),
  });

  expect(response.status()).toBe(202);

  return response.json();
}

export async function postInvalidWebhookPayload(request: APIRequestContext, payload: unknown) {
  return request.post("/api/webhooks/leads", {
    data: payload,
    headers: buildWebhookHeaders(),
  });
}
