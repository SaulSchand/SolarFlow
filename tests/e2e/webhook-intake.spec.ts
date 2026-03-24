import { expect, test } from "@playwright/test";

import { buildInvalidWebhookPayload, buildWebhookLeadPayload } from "./fixtures/lead-payloads";
import { cleanupTestLeads } from "./support/db";
import { createLeadViaWebhook, postInvalidWebhookPayload } from "./support/webhook";

test.beforeEach(async () => {
  await cleanupTestLeads();
});

test.afterEach(async () => {
  await cleanupTestLeads();
});

test("ingere lead valido via webhook e exibe o resultado na UI", async ({ page, request }) => {
  const payload = buildWebhookLeadPayload("Webhook Intake");
  const lead = await createLeadViaWebhook(request, payload);

  expect(lead.name).toBe(payload.name);
  expect(lead.classification).toBe("HOT");
  expect(lead.summary?.aiSummary?.length ?? 0).toBeGreaterThan(0);
  expect(lead.summary?.recommendation?.length ?? 0).toBeGreaterThan(0);

  await page.goto("/leads");
  await expect(page.getByTestId(`lead-row-${lead.id}`)).toContainText(payload.name);
  await page.getByTestId(`lead-link-${lead.id}`).click();

  await expect(page).toHaveURL(new RegExp(`/leads/${lead.id}$`));
  await expect(page.getByRole("heading", { name: payload.name })).toBeVisible();
  await expect(page.getByTestId("lead-classification")).toContainText("Quente");
  await expect(page.getByTestId("lead-summary")).not.toContainText("Resumo ainda nao gerado");
  await expect(page.getByTestId("lead-recommendation")).not.toContainText("Gerar resumo comercial");
});

test("rejeita payload invalido no webhook com erro controlado", async ({ request }) => {
  const response = await postInvalidWebhookPayload(request, buildInvalidWebhookPayload());
  const body = await response.json();

  expect(response.status()).toBe(400);
  expect(body).toMatchObject({
    error: expect.any(Object),
  });
});
