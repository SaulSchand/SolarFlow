import { expect, test } from "@playwright/test";

import { getCompanySettingSnapshot, restoreCompanySetting } from "./support/db";

let snapshot: Awaited<ReturnType<typeof getCompanySettingSnapshot>>;

test.beforeAll(async () => {
  snapshot = await getCompanySettingSnapshot();
});

test.afterAll(async () => {
  await restoreCompanySetting(snapshot);
});

test("salva configuracao simples e mantem persistencia apos reload", async ({ page }) => {
  const companyName = `${snapshot.companyName} ZZ E2E`;

  await page.goto("/settings");
  await page.getByTestId("settings-company-name").fill(companyName);
  await page.getByTestId("settings-save").click();
  await expect(page.getByTestId("settings-feedback")).toContainText("Configuracoes atualizadas com sucesso.");

  await page.reload();
  await expect(page.getByTestId("settings-company-name")).toHaveValue(companyName);
});
