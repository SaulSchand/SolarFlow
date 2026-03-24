import { expect, test } from "@playwright/test";

import { buildWebhookLeadPayload } from "./fixtures/lead-payloads";
import { cleanupTestLeads, createPendingFollowUpForLead } from "./support/db";
import { createLeadViaWebhook } from "./support/webhook";

test.beforeEach(async () => {
  await cleanupTestLeads();
});

test.afterEach(async () => {
  await cleanupTestLeads();
});

test("sincroniza follow-up automatico e permite disparo manual pela UI", async ({ page, request }) => {
  const payload = buildWebhookLeadPayload("Followup Queue", {
    channel: "WEB_FORM",
  });
  const lead = await createLeadViaWebhook(request, payload);
  await createPendingFollowUpForLead(lead.id);

  await page.goto("/followups");
  const card = page.getByTestId(/followup-card-/).filter({ hasText: payload.name }).first();
  await expect(card).toBeVisible();

  await page.getByTestId("followups-sync-button").click();
  await expect(page.getByTestId("followups-feedback")).toHaveText(
    /follow-up\(s\) automatico\(s\) criado\(s\)\.|Nenhuma automacao adicional identificada\./,
  );

  await expect(card).toBeVisible();
  await expect(card).toContainText("PENDING");

  await card.getByRole("button", { name: "Enviar agora" }).click();
  await expect(page.getByTestId("followups-feedback")).toContainText("Follow-up registrado como enviado com sucesso.");
  await expect(card).toContainText("SENT");
  await expect(card.getByRole("button", { name: "Enviado" })).toBeDisabled();
});
