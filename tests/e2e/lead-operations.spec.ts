import { expect, test } from "@playwright/test";

import { buildWebhookLeadPayload } from "./fixtures/lead-payloads";
import { cleanupTestLeads } from "./support/db";
import { createLeadViaWebhook } from "./support/webhook";

test.beforeEach(async () => {
  await cleanupTestLeads();
});

test.afterEach(async () => {
  await cleanupTestLeads();
});

test("atualiza status, responsavel e nota do lead com persistencia visual", async ({ page, request }) => {
  const payload = buildWebhookLeadPayload("Lead Operations", {
    averageBill: 540,
    interestLevel: "MEDIUM",
    urgency: "THIS_MONTH",
    channel: "WEB_FORM",
  });
  const lead = await createLeadViaWebhook(request, payload);
  const noteText = "ZZ E2E nota operacional persistida";

  await page.goto(`/leads/${lead.id}`);

  await page.getByTestId("lead-status-select").selectOption("PROPOSAL");
  await page.getByTestId("lead-status-save").click();
  await expect(page.getByTestId("lead-operation-feedback")).toContainText("Status atualizado com sucesso.");

  await page.getByTestId("lead-assignee-select").selectOption("user-admin");
  await page.getByTestId("lead-assignee-save").click();
  await expect(page.getByTestId("lead-operation-feedback")).toContainText("Responsavel atualizado com sucesso.");

  await page.getByTestId("lead-note-input").fill(noteText);
  await page.getByTestId("lead-note-save").click();
  await expect(page.getByTestId("lead-operation-feedback")).toContainText("Observacao registrada com sucesso.");

  await page.reload();

  await expect(page.getByTestId("lead-status-badge")).toContainText("Proposta");
  await expect(page.getByText("Responsavel designado: Marina Alves")).toBeVisible();
  await expect(page.getByTestId("lead-note-input")).toHaveValue("");
  await expect(page.getByText(noteText)).toBeVisible();
});
